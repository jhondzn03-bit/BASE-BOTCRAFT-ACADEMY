import { config } from '../../config.js';
import { getContextInfo, getMediaTarget, getMentionedJids, downloadMedia, targetJidFromValue } from './message.js';
import { addStickerMetadata } from '../services/sticker.js';
import { UserError } from './errors.js';
import { chunkText, jidNumber, unique } from './utils.js';

export function createTargetResolver(msg, args = [], options = {}) {
  return function targets() {
    const info = getContextInfo(msg?.message);
    const includeQuotedAuthor = !options.ignoreContextParticipant && info.participant;
    const jids = [
      ...getMentionedJids(msg?.message),
      ...(includeQuotedAuthor ? [info.participant] : []),
      ...args.filter((arg) => /^\d{8,15}$/.test(String(arg))).map(targetJidFromValue),
    ];
    return unique(jids)
      .filter((jid) => jid && !jid.endsWith('@g.us'))
      .map((jid) => ({ jid, number: jidNumber(jid) }));
  };
}

export function createContext({
  sock,
  msg,
  bot,
  settings,
  access,
  command,
  args,
  text,
  prefix,
  logger,
  groupAdmin = false,
  replyJid,
  statusReply = null,
}) {
  const sourceJid = msg.key?.remoteJid;
  const jid = replyJid || statusReply?.responseJid || sourceJid;
  const isGroup = Boolean(jid?.endsWith('@g.us'));
  const sender = msg.key?.participant || msg.key?.participantAlt || msg.key?.remoteJid || '';
  const senderNumber = jidNumber(sender);
  const identityJids = unique(
    [msg.key?.participant, msg.key?.participantAlt, msg.key?.remoteJid, msg.key?.remoteJidAlt].filter(
      (value) => value && !value.endsWith('@g.us') && value !== 'status@broadcast',
    ),
  );
  const senderLid = identityJids.find((value) => value.endsWith('@lid')) || '';
  const senderPhoneJid = identityJids.find((value) => value.endsWith('@s.whatsapp.net')) || '';

  const sendText = async (body, options = {}) => {
    const parts = chunkText(String(body), 3500);
    const results = [];
    for (const [index, part] of parts.entries()) {
      results.push(
        await sock.sendMessage(
          jid,
          {
            text: part,
            ...(options.mentions ? { mentions: options.mentions } : {}),
            ...(options.extra || {}),
          },
          { quoted: index === 0 ? msg : undefined, ...(options.sendOptions || {}) },
        ),
      );
    }
    return results;
  };

  const ctx = {
    sock,
    msg,
    bot,
    settings,
    access,
    command,
    args,
    text,
    prefix,
    logger,
    sourceJid,
    jid,
    statusReply,
    isStatusReply: Boolean(statusReply),
    statusAuthor: statusReply?.authorJid || '',
    statusKey: statusReply?.statusKey || null,
    statusMessage: statusReply?.statusMessage || null,
    sender,
    senderJid: sender,
    senderNumber,
    senderLid,
    senderPhoneJid,
    isGroup,
    groupAdmin,
    isOwner: access.isOwner,
    isMod: access.isMod,
    isPremium: access.isPremium,
    level: access.level,
    reply: sendText,
    send: (content, options = {}) => sock.sendMessage(jid, content, options),
    react: (emoji = settings.emoji || '⚡') =>
      sock.sendMessage(jid, { react: { text: emoji, key: msg.key } }).catch(() => {}),
    mention: (numberOrJid) =>
      numberOrJid.includes('@') ? numberOrJid : `${String(numberOrJid).replace(/\D/g, '')}@s.whatsapp.net`,
    targets: createTargetResolver(msg, args, {
      ignoreContextParticipant: Boolean(statusReply),
    }),
    getMedia: () => getMediaTarget(msg),
    downloadMedia: async () => {
      const media = getMediaTarget(msg);
      if (!media) {
        throw new UserError(
          statusReply
            ? 'El estado citado no contiene un medio compatible. Responde al estado con el comando adecuado.'
            : 'Responde a una imagen, video, sticker o audio.',
        );
      }
      try {
        const buffer = await downloadMedia(sock, media.target, logger);
        return { ...media, buffer };
      } catch (error) {
        if (media.quoted && statusReply) {
          throw new UserError(
            'No se pudo descargar el medio del estado. Puede haber expirado o ya no estar disponible.',
          );
        }
        throw error;
      }
    },
    sendImage: async (content, caption = '', options = {}) => {
      const image =
        typeof content === 'string'
          ? { url: content }
          : content && !Buffer.isBuffer(content) && content.buffer
            ? content.buffer
            : content;
      return sock.sendMessage(
        jid,
        { image, caption, ...(options.mentions ? { mentions: options.mentions } : {}) },
        { quoted: msg },
      );
    },
    sendVideo: async (content, caption = '', options = {}) => {
      const video = typeof content === 'string' ? { url: content } : content;
      return sock.sendMessage(
        jid,
        {
          video,
          caption,
          mimetype: 'video/mp4',
          ...(options.gifPlayback ? { gifPlayback: true } : {}),
          ...(options.mentions ? { mentions: options.mentions } : {}),
        },
        { quoted: msg },
      );
    },
    sendAudio: async (content, options = {}) => {
      const audio = Buffer.isBuffer(content) ? content : { url: content };
      return sock.sendMessage(
        jid,
        {
          audio,
          mimetype: options.mimetype || 'audio/mp4',
          ptt: Boolean(options.ptt),
        },
        { quoted: msg },
      );
    },
    sendDocument: async (content, fileName, mimetype = 'application/octet-stream', caption = '') =>
      sock.sendMessage(
        jid,
        {
          document: Buffer.isBuffer(content) ? content : { url: content },
          fileName,
          mimetype,
          caption,
        },
        { quoted: msg },
      ),
    sendSticker: async (buffer) => {
      const withMeta = await addStickerMetadata(buffer, settings.botName || config.botName, config.developer);
      return sock.sendMessage(
        jid,
        { sticker: withMeta, mimetype: 'image/webp' },
        { quoted: msg },
      );
    },
    sendStickerFile: (filePath) => sock.sendMessage(jid, { sticker: { url: filePath } }, { quoted: msg }),
  };

  return ctx;
}
