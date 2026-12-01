import path from 'node:path';
import { config, defaults } from '../../config.js';
import { JsonStore } from './store.js';

const store = new JsonStore(path.join(config.paths.database, 'config.json'), { bots: {} });

export async function getSettings(botId = 'main') {
  const data = await store.get();
  return { ...defaults, ...(data.bots?.[botId] || {}) };
}

export async function updateSettings(botId = 'main', patch = {}) {
  return store.update((data) => {
    data.bots ??= {};
    data.bots[botId] = { ...defaults, ...(data.bots[botId] || {}), ...patch };
    return data.bots[botId];
  });
}

export async function resetSettings(botId = 'main') {
  return store.update((data) => {
    data.bots ??= {};
    data.bots[botId] = { ...defaults };
    return data.bots[botId];
  });
}

export async function getAllSettings() {
  const data = await store.get();
  return data.bots || {};
}

export function defaultBannerPath() {
  return path.join(config.paths.assets, 'banner.svg');
}
