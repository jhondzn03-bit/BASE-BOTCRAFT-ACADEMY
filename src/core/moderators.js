import path from 'node:path';
import { config } from '../../config.js';
import { JsonStore } from './store.js';
import { cleanNumber, unique } from './utils.js';

const store = new JsonStore(path.join(config.paths.database, 'moderators.json'), { bots: {} });

const empty = () => ({ mods: [], premium: [] });

export async function getStaff(botId = 'main') {
  const data = await store.get();
  return { ...empty(), ...(data.bots?.[botId] || {}) };
}

async function mutate(botId, mutator) {
  return store.update((data) => {
    data.bots ??= {};
    const current = { ...empty(), ...(data.bots[botId] || {}) };
    mutator(current);
    current.mods = unique(current.mods.map(cleanNumber).filter(Boolean));
    current.premium = unique(current.premium.map(cleanNumber).filter(Boolean));
    data.bots[botId] = current;
    return current;
  });
}

export async function addMod(botId, number) {
  const value = cleanNumber(number);
  return mutate(botId, (staff) => {
    if (!staff.mods.includes(value)) staff.mods.push(value);
  });
}

export async function removeMod(botId, number) {
  const value = cleanNumber(number);
  return mutate(botId, (staff) => {
    staff.mods = staff.mods.filter((mod) => mod !== value);
  });
}

export async function addPremium(botId, number) {
  const value = cleanNumber(number);
  return mutate(botId, (staff) => {
    if (!staff.premium.includes(value)) staff.premium.push(value);
  });
}

export async function removePremium(botId, number) {
  const value = cleanNumber(number);
  return mutate(botId, (staff) => {
    staff.premium = staff.premium.filter((user) => user !== value);
  });
}

export async function isModNumber(botId, number) {
  const staff = await getStaff(botId);
  return staff.mods.includes(cleanNumber(number));
}

export async function isPremiumNumber(botId, number) {
  const staff = await getStaff(botId);
  return staff.premium.includes(cleanNumber(number));
}
