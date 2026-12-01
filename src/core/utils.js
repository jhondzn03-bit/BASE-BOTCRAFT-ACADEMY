export const pick = (items = []) => items[Math.floor(Math.random() * items.length)];
export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const cleanNumber = (value = '') => String(value).replace(/\D/g, '');
export const jidNumber = (value = '') =>
  cleanNumber(String(value || '').split(':')[0].split('@')[0]);

export const toJid = (value = '') => {
  const number = cleanNumber(value);
  return number ? `${number}@s.whatsapp.net` : '';
};

export const unique = (items = []) => [...new Set(items.filter(Boolean))];

export const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const chunk = (items, size) => {
  const result = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
};

export const titleCase = (value = '') =>
  String(value)
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const formatBytes = (bytes = 0) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

export const formatDuration = (ms = 0) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(' ');
};

export const isUrl = (value = '') => {
  try {
    const url = new URL(String(value).trim());
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
};

export const extractUrl = (text = '') => {
  const match = String(text).match(/https?:\/\/[^\s]+/i);
  return match?.[0] || '';
};

export const hashString = (value = '') => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const chunkText = (text = '', max = 3500) => {
  const value = String(text);
  if (value.length <= max) return [value];
  const parts = [];
  let rest = value;
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max);
    if (cut < max * 0.5) cut = max;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest) parts.push(rest);
  return parts;
};

export async function fetchBuffer(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 60000);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        'user-agent':
          options.headers?.['user-agent'] ||
          'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36',
        accept: options.headers?.accept || '*/*',
        ...(options.headers || {}),
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} al descargar el archivo`);
    return Buffer.from(await response.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 30000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        accept: 'application/json',
        'user-agent': options.headers?.['user-agent'] || 'BOTCRAFT-BASE/1.0',
        ...(options.headers || {}),
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} al consultar la API`);
    return response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchText(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 30000);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      ...options,
      signal: options.signal || controller.signal,
      headers: {
        'user-agent':
          options.headers?.['user-agent'] ||
          'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/124 Mobile Safari/537.36',
        accept: options.headers?.accept || 'text/html,application/xhtml+xml',
        ...(options.headers || {}),
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} al consultar la página`);
    return response.text();
  } finally {
    clearTimeout(timer);
  }
}
