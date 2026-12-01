import { config } from '../../config.js';
import { UserError } from '../core/errors.js';
import { jidNumber } from '../core/utils.js';
import {
  botIsAdmin,
  getGroupMetadata,
  invalidateGroup,
  isGroupAdmin,
} from './groups.js';

export function requireGroup(ctx) {
  if (!ctx.isGroup) throw new UserError('Este comando solo funciona en grupos.');
  return ctx.jid;
}

export function groupTargets(ctx) {
  const targets = ctx.targets();
  if (!targets.length) {
    throw new UserError('Menciona, responde o escribe el número del usuario objetivo.');
  }
  return targets;
}

export async function ensureBotAdmin(ctx) {
  const ok = await botIsAdmin(ctx.sock, ctx.jid);
  if (!ok) throw new UserError('Necesito ser administrador del grupo para hacer eso.');
  return true;
}

export async function ensureTargetAllowed(ctx, targetJid) {
  const number = jidNumber(targetJid);
  const botIds = [ctx.sock.user?.id, ctx.sock.user?.lid].filter(Boolean);
  if (botIds.some((id) => jidNumber(id) === number)) {
    throw new UserError('No puedo ejecutar esa acción sobre mí mismo.');
  }
  if (number === config.ownerNumber || number === ctx.access.ownerNumber) {
    throw new UserError('Ese número es OWNER y está protegido.');
  }
  const staff = ctx.access.staff?.mods || [];
  if (!ctx.isOwner && staff.includes(number)) {
    throw new UserError('Ese usuario es MOD y está protegido.');
  }
  if (!ctx.isOwner) {
    const admin = await isGroupAdmin(ctx.sock, ctx.jid, {
      jids: [targetJid],
      numbers: [number],
      primaryJid: targetJid,
    });
    if (admin) throw new UserError('No puedes aplicar esa acción a otro administrador.');
  }
  return true;
}

export async function removeParticipant(ctx, targets, { ban = false, reason = '' } = {}) {
  const jids = [];
  for (const target of targets) {
    await ensureTargetAllowed(ctx, target.jid);
    jids.push(target.jid);
  }
  if (!jids.length) return;
  await ctx.sock.groupParticipantsUpdate(ctx.jid, jids, 'remove');
  invalidateGroup(ctx.jid);
  if (ban) {
    const { addBan } = await import('./groups.js');
    for (const target of targets) await addBan(ctx.jid, target.jid);
  }
  return jids;
}

export async function changeAdmin(ctx, targets, action) {
  const jids = [];
  for (const target of targets) {
    if (action === 'demote') await ensureTargetAllowed(ctx, target.jid);
    jids.push(target.jid);
  }
  await ctx.sock.groupParticipantsUpdate(ctx.jid, jids, action);
  invalidateGroup(ctx.jid);
  return jids;
}

export async function groupMetadata(ctx) {
  return getGroupMetadata(ctx.sock, ctx.jid, true);
}

export function targetsText(targets) {
  return targets.map((target) => `@${target.number}`).join(', ');
}

export function targetsMentions(targets) {
  return targets.map((target) => target.jid);
}
