import { config } from '../../config.js';
import { getStaff } from '../core/moderators.js';
import { identityFromMessage } from '../core/message.js';
import { cleanNumber, unique } from '../core/utils.js';

export function matchesNumber(identity, number) {
  const target = cleanNumber(number);
  if (!target) return false;
  return identity.numbers.some((candidate) => candidate === target);
}

export async function resolveAccess({ botId = 'main', msg, ownerNumber }) {
  const identity = identityFromMessage(msg);
  const staff = await getStaff(botId);
  const botOwner = cleanNumber(ownerNumber || config.ownerNumber);
  const isBotOwner = matchesNumber(identity, botOwner);
  const isMainOwner = matchesNumber(identity, config.ownerNumber);
  const isOwner = Boolean(isBotOwner || isMainOwner);
  const isMod = Boolean(isOwner || identity.numbers.some((n) => staff.mods.includes(n)));
  const isPremium = Boolean(
    isOwner || identity.numbers.some((n) => staff.premium.includes(n)),
  );
  return {
    identity,
    staff,
    ownerNumber: botOwner,
    isOwner,
    isMainOwner,
    isMod,
    isPremium,
    level: isOwner ? 'OWNER' : isMod ? 'MOD' : 'USER',
    numbers: identity.numbers,
    jids: identity.jids,
  };
}

export function accessLabel(access) {
  if (access.isOwner) return 'OWNER';
  if (access.isMod) return 'MOD';
  if (access.isPremium) return 'PREMIUM';
  return 'USER';
}

export function canUseCustomization(access) {
  return Boolean(access?.isOwner || access?.isMod);
}

export function modNumbersInArgs(access, args = []) {
  const candidates = unique([
    ...access.identity.numbers,
    ...args.map(cleanNumber),
  ]).filter(Boolean);
  return candidates;
}
