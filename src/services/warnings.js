import { config } from '../../config.js';
import { jidNumber } from '../core/utils.js';
import {
  addWarn,
  botIsAdmin,
  getWarns,
  invalidateGroup,
} from './groups.js';

export async function applyWarning({
  sock,
  jid,
  targetJid,
  reason = 'Infracción de las reglas',
  by = 'Automod',
  limit = config.warnLimit,
}) {
  const number = jidNumber(targetJid);
  const warnings = await addWarn(jid, number, {
    reason,
    by,
    at: Date.now(),
  });
  const total = warnings.length;
  const reached = total >= limit;
  let removed = false;
  if (reached) {
    const canKick = await botIsAdmin(sock, jid);
    if (canKick) {
      await sock.groupParticipantsUpdate(jid, [targetJid], 'remove').catch(() => {});
      invalidateGroup(jid);
      removed = true;
    }
  }
  return { warnings, total, limit, reached, removed };
}

export async function currentWarns(jid, targetJid) {
  return getWarns(jid, targetJid);
}
