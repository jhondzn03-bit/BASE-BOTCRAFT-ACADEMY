import { config } from '../../config.js';
import { createContext } from '../core/context.js';
import { UserError } from '../core/errors.js';
import { extractText, getStatusReplyContext } from '../core/message.js';
import { getSettings } from '../core/settings.js';
import { logger as defaultLogger } from '../core/logger.js';
import { resolveAccess } from '../middlewares/permissions.js';
import { runGroupModeration } from '../middlewares/moderation.js';
import { isGroupAdmin } from '../services/groups.js';

const IGNORED_JIDS = new Set(['status@broadcast']);
const BOT_READY = new Set();

export async function handleMessage(sock, msg, bot = { id: 'main' }, deps = {}) {
  if (!msg?.message) return;
  const logger = deps.logger || defaultLogger;
  const registry = deps.registry;
  const jid = msg.key?.remoteJid;
  if (!jid || jid.endsWith('@newsletter')) return;
  const statusReply = getStatusReplyContext(msg);
  if (IGNORED_JIDS.has(jid) && !statusReply) return;
  if (msg.message?.protocolMessage || msg.message?.senderKeyDistributionMessage) return;

  const chatJid = statusReply?.responseJid || jid;
  if (!chatJid) return;

  const settings = await getSettings(bot.id);
  const body = extractText(msg.message).trim();
  const access = await resolveAccess({ botId: bot.id, msg, ownerNumber: bot.ownerNumber });
  if (msg.key?.fromMe && !access.isOwner) return;

  const isGroup = chatJid.endsWith('@g.us');
  const moderation = await runGroupModeration({ sock, msg, body, access });
  if (moderation.blocked) return;

  const prefix = settings.prefix || config.prefix;
  if (!body.startsWith(prefix)) return;
  const raw = body.slice(prefix.length).trim();
  if (!raw) return;
  const match = raw.match(/^(\S+)(?:\s+([\s\S]*))?$/);
  const name = (match?.[1] || '').toLowerCase();
  const restText = (match?.[2] || '').trim();
  const args = restText ? restText.split(/\s+/) : [];
  const command = registry?.get(name);
  if (!command) return;

  const groupAdmin = isGroup ? await isGroupAdmin(sock, chatJid, access.identity) : false;
  const ctx = createContext({
    sock,
    msg,
    bot,
    settings,
    access,
    command,
    args,
    text: restText,
    prefix,
    logger,
    groupAdmin,
    replyJid: chatJid,
    statusReply,
  });

  const deny = async (text) => {
    await ctx.reply(text);
    return;
  };

  if (command.mainOnly && bot.isSubbot) {
    return deny('⚡ Este comando solo está disponible en el bot principal.');
  }
  if (command.ownerOnly && !access.isOwner) {
    return deny('👑 Este comando es exclusivo del OWNER de BOTCRAFT BASE.');
  }
  if (command.modOnly && !(access.isOwner || access.isMod)) {
    return deny('🔧 Este comando es exclusivo de moderadores autorizados.');
  }
  if (command.premiumOnly && !access.isPremium) {
    return deny('💎 Este comando requiere nivel PREMIUM. Pide acceso al owner.');
  }
  if (command.groupOnly && !isGroup) {
    return deny('👥 Este comando solo se puede usar dentro de un grupo.');
  }
  if (command.adminOnly && !(access.isOwner || access.isMod || groupAdmin)) {
    return deny('🛡️ Este comando requiere ser administrador del grupo, MOD u OWNER.');
  }

  if (!BOT_READY.has(bot.id)) {
    BOT_READY.add(bot.id);
    logger.info({ bot: bot.id }, 'Handler listo');
  }

  await ctx.react(settings.emoji || '⚡').catch(() => {});
  try {
    await command.run(ctx);
  } catch (error) {
    if (error instanceof UserError) {
      await ctx.reply(`⚠️ ${error.message}`).catch(() => {});
      return;
    }
    logger.error({ err: error, command: command.name, bot: bot.id }, 'Error ejecutando comando');
    await ctx
      .reply(
        `💥 Ocurrió un error al ejecutar *${prefix}${command.name}*.\n` +
          `⚡ Revisa los logs o intenta de nuevo.`,
      )
      .catch(() => {});
  }
}

export { isGroupAdmin };
