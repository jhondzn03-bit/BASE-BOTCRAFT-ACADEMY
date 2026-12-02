import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { jidNumber, unique } from './utils.js';

export const STATUS_JID = 'status@broadcast';

export function isStatusJid(jid = '') {
  return jid === STATUS_JID;
}

export function unwrapMessage(message = {}) {
  let current = message || {};
  for (let i = 0; i < 12; i += 1) {
    if (current?.ephemeralMessage?.message) current = current.ephemeralMessage.message;
    else if (current?.viewOnceMessage?.message) current = current.viewOnceMessage.message;
    else if (current?.viewOnceMessageV2?.message) current = current.viewOnceMessageV2.message;
    else if (current?.viewOnceMessageV2Extension?.message)
      current = current.viewOnceMessageV2Extension.message;
    else if (current?.documentWithCaptionMessage?.message)
      current = current.documentWithCaptionMessage.message;
    else if (current?.editedMessage?.message) current = current.editedMessage.message;
    else if (current?.groupStatusMessage?.message) current = current.groupStatusMessage.message;
    else if (current?.groupStatusMessageV2?.message) current = current.groupStatusMessageV2.message;
    else if (current?.associatedChildMessage?.message)
      current = current.associatedChildMessage.message;
    else break;
  }
  return current || {};
}

export function extractText(message = {}) {
  const content = unwrapMessage(message);
  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    content.documentMessage?.caption ||
    content.ptvMessage?.caption ||
    content.buttonsResponseMessage?.selectedButtonId ||
    content.listResponseMessage?.singleSelectReply?.selectedRowId ||
    content.templateButtonReplyMessage?.selectedId ||
    content.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson ||
    ''
  );
}

const CONTEXT_KEYS = [
  'extendedTextMessage',
  'imageMessage',
  'videoMessage',
  'ptvMessage',
  'audioMessage',
  'documentMessage',
  'stickerMessage',
  'buttonsResponseMessage',
  'listResponseMessage',
  'templateButtonReplyMessage',
];

export function getContextInfo(message = {}) {
  const content = unwrapMessage(message);
  for (const key of CONTEXT_KEYS) {
    const info = content?.[key]?.contextInfo;
    if (info) return info;
  }
  return {};
}

export function getMentionedJids(message = {}) {
  const info = getContextInfo(message);
  return unique(info.mentionedJid || []);
}

export function getQuotedMessage(msg) {
  const info = getContextInfo(msg?.message);
  if (!info?.quotedMessage) return null;
  return {
    key: {
      remoteJid: info.remoteJid || msg.key?.remoteJid,
      fromMe: false,
      id: info.stanzaId,
      participant: info.participant || msg.key?.participantAlt || msg.key?.participant,
    },
    message: info.quotedMessage,
    messageTimestamp: info.quotedMessageTimestamp,
  };
}

export function getStatusReplyContext(msg) {
  if (!msg?.message || !msg.key) return null;
  const info = getContextInfo(msg.message);
  const chatJid = msg.key.remoteJid || '';
  const quotedJid = info?.remoteJid || '';
  const statusChat = isStatusJid(chatJid);
  const quotesStatus = isStatusJid(quotedJid) || Boolean(info?.isGroupStatus);

  if (!statusChat && !quotesStatus) return null;
  if (!info?.quotedMessage && !info?.stanzaId) return null;

  const quoted = getQuotedMessage(msg);
  const authorJid =
    info?.participant || (statusChat ? msg.key.participant : '') || msg.participant || '';
  const senderJid = statusChat
    ? msg.key.participant || msg.key.participantAlt || msg.participant || ''
    : chatJid;
  const responseJid = senderJid || chatJid;

  if (!responseJid || isStatusJid(responseJid)) return null;

  return {
    isStatusReply: true,
    isGroupStatus: Boolean(info?.isGroupStatus),
    chatJid,
    responseJid,
    authorJid,
    statusJid: quotedJid || STATUS_JID,
    statusKey: {
      remoteJid: quotedJid || STATUS_JID,
      fromMe: false,
      id: info?.stanzaId || quoted?.key?.id || '',
      participant: authorJid || undefined,
    },
    statusMessage: info?.quotedMessage || null,
    quotedMessage: quoted,
    contextInfo: info,
  };
}

export function detectMedia(message = {}) {
  const content = unwrapMessage(message);
  if (content.imageMessage) return { type: 'image', content: content.imageMessage };
  if (content.videoMessage)
    return {
      type: content.videoMessage.gifPlayback ? 'gif' : 'video',
      content: content.videoMessage,
    };
  if (content.ptvMessage) return { type: 'video', content: content.ptvMessage };
  if (content.stickerMessage) return { type: 'sticker', content: content.stickerMessage };
  if (content.audioMessage) return { type: 'audio', content: content.audioMessage };
  if (content.documentMessage) return { type: 'document', content: content.documentMessage };
  return null;
}

export function getMediaTarget(msg) {
  const direct = detectMedia(msg?.message);
  if (direct) return { target: msg, ...direct, quoted: false };
  const quoted = getQuotedMessage(msg);
  if (quoted) {
    const media = detectMedia(quoted.message);
    if (media) return { target: quoted, ...media, quoted: true };
  }
  return null;
}

export async function downloadMedia(sock, target, logger) {
  return downloadMediaMessage(target, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage });
}

export function getDisappearingText() {
  return '\u200e'.repeat(1);
}

export function identityFromMessage(msg) {
  const key = msg?.key || {};
  const jids = unique([
    key.participant,
    key.participantAlt,
    key.remoteJid,
    key.remoteJidAlt,
  ].filter((jid) => jid && !jid.endsWith('@g.us')));
  const numbers = unique(jids.map(jidNumber).filter(Boolean));
  return {
    jids,
    numbers,
    primaryJid: key.participant || key.participantAlt || key.remoteJid || '',
  };
}

export function jidMatches(a = '', b = '') {
  if (!a || !b) return false;
  if (a === b) return true;
  return jidNumber(a) === jidNumber(b);
}

export function targetJidFromValue(value = '') {
  const string = String(value);
  if (string.includes('@')) return string;
  const number = string.replace(/\D/g, '');
  return number ? `${number}@s.whatsapp.net` : '';
}
