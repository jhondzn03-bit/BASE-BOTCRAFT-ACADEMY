import { config } from '../../config.js';
import { jidNumber } from '../core/utils.js';
import {
  addMute,
  botIsAdmin,
  getGroupMetadata,
  getGroupSettings,
  isBanned,
  isGroupAdmin,
  isMuted,
  removeMute,
} from '../services/groups.js';
import { applyWarning } from '../services/warnings.js';

const LINK_PATTERN =
  /(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/|telegram\.me\/|discord\.gg\/|bit\.ly\/|tinyurl\.com\/)/i;

const spamMap = new Map();

function senderTarget(msg) {
  return msg.key?.participant || msg.key?.participantAlt || msg.key?.remoteJid || '';
}

async function deleteMessage(sock, msg) {
  await sock.sendMessage(msg.key.remoteJid, { delete: msg.key }).catch(() => {});
}

export async function runGroupModeration({ sock, msg, body, access }) {
  const jid = msg.key?.remoteJid;
  if (!jid?.endsWith('@g.us') || msg.key?.fromMe) return { blocked: false };

  const target = senderTarget(msg);
  if (!target) return { blocked: false };

  if (access.isOwner || access.isMod) return { blocked: false };

  const senderIsAdmin = await isGroupAdmin(sock, jid, access.identity);
  if (senderIsAdmin) return { blocked: false };

  const settings = await getGroupSettings(jid);

  if (await isBanned(jid, target)) {
    await deleteMessage(sock, msg);
    const canKick = await botIsAdmin(sock, jid);
    if (canKick) await sock.groupParticipantsUpdate(jid, [target], 'remove').catch(() => {});
    return { blocked: true };
  }

  if ((await isMuted(jid, target)) || settings.muted.some((n) => jidNumber(n) === jidNumber(target))) {
    await deleteMessage(sock, msg);
    return { blocked: true };
  }

  if (settings.antilink && body && LINK_PATTERN.test(body)) {
    await deleteMessage(sock, msg);
    const result = await applyWarning({
      sock,
      jid,
      targetJid: target,
      reason: 'Enviar enlaces sin permiso',
      by: 'Antilink',
    });
    await sock
      .sendMessage(jid, {
        text: `🔗 @${jidNumber(target)} los enlaces están prohibidos.\n⚠️ Advertencia ${result.total}/${result.limit}.`,
        mentions: [target],
      })
      .catch(() => {});
    return { blocked: true };
  }

  if (settings.antispam && body) {
    const key = `${jid}:${jidNumber(target)}`;
    const now = Date.now();
    const entry = spamMap.get(key) || { count: 0, first: now, warned: false };
    if (now - entry.first > config.antispamWindowMs) {
      entry.count = 0;
      entry.first = now;
      entry.warned = false;
    }
    entry.count += 1;
    spamMap.set(key, entry);
    if (entry.count > config.antispamMax) {
      await deleteMessage(sock, msg);
      if (!entry.warned) {
        entry.warned = true;
        const result = await applyWarning({
          sock,
          jid,
          targetJid: target,
          reason: 'Spam / flood de mensajes',
          by: 'Antispam',
        });
        await sock
          .sendMessage(jid, {
            text: `🚫 @${jidNumber(target)} evita el spam.\n⚠️ Advertencia ${result.total}/${result.limit}.`,
            mentions: [target],
          })
          .catch(() => {});
      }
      return { blocked: true };
    }
    if (spamMap.size > 500) spamMap.clear();
  }

  return { blocked: false };
}

export async function muteMember(jid, target) {
  await addMute(jid, target);
}

export async function unmuteMember(jid, target) {
  await removeMute(jid, target);
}

export async function groupInfoFor(sock, jid) {
  return getGroupMetadata(sock, jid, true);
}
