import path from 'node:path';
import { config } from '../../config.js';
import { JsonStore } from '../core/store.js';
import { jidNumber, unique } from '../core/utils.js';

const store = new JsonStore(path.join(config.paths.database, 'groups.json'), { groups: {} });
const cache = new Map();
const CACHE_MS = 30000;

export const DEFAULT_WELCOME =
  '✨ ¡Bienvenido/a {user} a *{group}*!\n⚡ Ahora somos {count} integrantes.\n🎓 BOTCRAFT ACADEMY';
export const DEFAULT_GOODBYE =
  '👋 *{user}* salió de *{group}*.\n⚡ Quedamos {count} integrantes.';

export function defaultGroupSettings() {
  return {
    banned: [],
    muted: [],
    warns: {},
    welcome: { enabled: false, text: DEFAULT_WELCOME },
    goodbye: { enabled: false, text: DEFAULT_GOODBYE },
    antilink: false,
    antispam: false,
  };
}

export async function getGroupSettings(jid) {
  const data = await store.get();
  return { ...defaultGroupSettings(), ...(data.groups?.[jid] || {}) };
}

export async function updateGroupSettings(jid, patch) {
  return store.update((data) => {
    data.groups ??= {};
    data.groups[jid] = {
      ...defaultGroupSettings(),
      ...(data.groups[jid] || {}),
      ...patch,
    };
    return data.groups[jid];
  });
}

async function mutate(jid, mutator) {
  return store.update((data) => {
    data.groups ??= {};
    const current = { ...defaultGroupSettings(), ...(data.groups[jid] || {}) };
    mutator(current);
    current.banned = unique(current.banned);
    current.muted = unique(current.muted);
    data.groups[jid] = current;
    return current;
  });
}

export async function getGroupMetadata(sock, jid, force = false) {
  const cached = cache.get(jid);
  if (!force && cached && Date.now() - cached.at < CACHE_MS) return cached.data;
  const data = await sock.groupMetadata(jid);
  cache.set(jid, { at: Date.now(), data });
  return data;
}

export function invalidateGroup(jid) {
  cache.delete(jid);
}

function participantMatches(participant, identity) {
  if (!participant) return false;
  const ids = [participant.id, participant.lid, participant.phoneNumber].filter(Boolean);
  return ids.some(
    (id) =>
      identity.jids.includes(id) ||
      identity.numbers.includes(jidNumber(id)) ||
      id === identity.primaryJid,
  );
}

export async function isGroupAdmin(sock, jid, identity) {
  try {
    const metadata = await getGroupMetadata(sock, jid);
    const participant = metadata.participants.find((item) => participantMatches(item, identity));
    return Boolean(participant?.admin || participant?.isAdmin || participant?.isSuperAdmin);
  } catch {
    return false;
  }
}

export async function botIsAdmin(sock, jid) {
  try {
    const metadata = await getGroupMetadata(sock, jid, true);
    const botIds = [sock.user?.id, sock.user?.lid].filter(Boolean);
    return metadata.participants.some((participant) => {
      const ids = [participant.id, participant.lid, participant.phoneNumber].filter(Boolean);
      return ids.some((id) => botIds.some((botId) => jidNumber(id) === jidNumber(botId))) &&
        Boolean(participant.admin);
    });
  } catch {
    return false;
  }
}

export async function isBanned(jid, jidOrNumber) {
  const settings = await getGroupSettings(jid);
  const number = jidNumber(jidOrNumber);
  return settings.banned.some((value) => jidNumber(value) === number);
}

export async function addBan(jid, jidOrNumber) {
  const value = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    if (!settings.banned.includes(value)) settings.banned.push(value);
  });
}

export async function removeBan(jid, jidOrNumber) {
  const value = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    settings.banned = settings.banned.filter((item) => jidNumber(item) !== value);
  });
}

export async function isMuted(jid, jidOrNumber) {
  const settings = await getGroupSettings(jid);
  const number = jidNumber(jidOrNumber);
  return settings.muted.some((value) => jidNumber(value) === number);
}

export async function addMute(jid, jidOrNumber) {
  const value = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    if (!settings.muted.includes(value)) settings.muted.push(value);
  });
}

export async function removeMute(jid, jidOrNumber) {
  const value = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    settings.muted = settings.muted.filter((item) => jidNumber(item) !== value);
  });
}

export async function getWarns(jid, jidOrNumber) {
  const settings = await getGroupSettings(jid);
  return settings.warns[jidNumber(jidOrNumber)] || [];
}

export async function addWarn(jid, jidOrNumber, warn) {
  const number = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    settings.warns[number] ??= [];
    settings.warns[number].push(warn);
  });
}

export async function clearWarns(jid, jidOrNumber, all = false) {
  const number = jidNumber(jidOrNumber);
  return mutate(jid, (settings) => {
    if (all || !settings.warns[number]) settings.warns[number] = [];
    else settings.warns[number] = settings.warns[number].slice(0, -1);
    if (settings.warns[number].length === 0) delete settings.warns[number];
  });
}

export async function listWarns(jid) {
  const settings = await getGroupSettings(jid);
  return settings.warns;
}
