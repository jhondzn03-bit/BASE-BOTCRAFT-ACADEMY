import 'dotenv/config';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const cleanNumber = (value = '') => String(value).replace(/\D/g, '');

const toBool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'si', 'sí', 'yes', 'on'].includes(String(value).toLowerCase());
};

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const config = {
  rootDir,
  botName: process.env.BOT_NAME || 'BOTCRAFT BASE',
  developer: process.env.BOT_DEVELOPER || 'BOTCRAFT ACADEMY',
  ownerNumber: cleanNumber(process.env.OWNER_NUMBER || '50375638328'),
  ownerName: process.env.OWNER_NAME || 'BOTCRAFT ACADEMY',
  prefix: process.env.BOT_PREFIX || '.',
  emoji: process.env.BOT_EMOJI || '⚡',
  bio: process.env.BOT_BIO || 'BOTCRAFT BASE · Aprende y crea con BOTCRAFT ACADEMY',
  menuText: process.env.BOT_MENU || 'Bienvenido a BOTCRAFT BASE, tu laboratorio de programación en WhatsApp.',
  pairingNumber: cleanNumber(process.env.PAIRING_NUMBER || ''),
  timezone: process.env.TIMEZONE || 'America/El_Salvador',
  logLevel: process.env.LOG_LEVEL || 'info',
  warnLimit: toInt(process.env.WARN_LIMIT, 3),
  antispamWindowMs: toInt(process.env.ANTISPAM_WINDOW_MS, 8000),
  antispamMax: toInt(process.env.ANTISPAM_MAX, 7),
  maxSubbotsOwner: toInt(process.env.MAX_SUBBOTS_OWNER, 10),
  maxSubbotsPremium: toInt(process.env.MAX_SUBBOTS_PREMIUM, 3),
  maxSubbotsNormal: toInt(process.env.MAX_SUBBOTS_NORMAL, 1),
  repoUrl: process.env.REPO_URL || '',
  forcePairing: toBool(process.env.FORCE_PAIRING, false),
  autoStartSubbots: toBool(process.env.AUTO_START_SUBBOTS, true),
  waVersion: process.env.WA_VERSION || '',
  paths: {
    assets: path.join(rootDir, 'assets'),
    database: process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(rootDir, 'database'),
    sessions: process.env.SESSIONS_DIR ? path.resolve(process.env.SESSIONS_DIR) : path.join(rootDir, 'sessions'),
    plugins: path.join(rootDir, 'plugins'),
    temp: process.env.TEMP_DIR
      ? path.resolve(process.env.TEMP_DIR)
      : path.join(os.tmpdir(), 'botcraft-base'),
  },
  apis: {
    tiktok: process.env.TIKTOK_API || 'https://www.tikwm.com/api/',
    facebook: process.env.FACEBOOK_API || '',
    instagram: process.env.INSTAGRAM_API || '',
    pinterest: process.env.PINTEREST_API || '',
  },
  commands: {
    playLimitMb: toInt(process.env.PLAY_LIMIT_MB, 60),
    videoLimitMb: toInt(process.env.VIDEO_LIMIT_MB, 64),
    downloadTimeoutMs: toInt(process.env.DOWNLOAD_TIMEOUT_MS, 120000),
  },
};

export function resolveWaVersion(raw = config.waVersion) {
  const parts = String(raw)
    .split(',')
    .map((value) => Number(value.trim()));
  if (parts.length === 3 && parts.every((value) => Number.isInteger(value) && value >= 0)) {
    return parts;
  }
  return null;
}

export const defaults = {
  botName: config.botName,
  prefix: config.prefix,
  bio: config.bio,
  menuText: config.menuText,
  emoji: config.emoji,
  ownerName: config.ownerName,
  banner: 'default',
};
