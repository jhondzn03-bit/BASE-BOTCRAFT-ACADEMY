import path from 'node:path';
import { rm } from 'node:fs/promises';
import { config } from '../../config.js';
import { createConnection } from '../connection/connect.js';
import { authDirFor, isRegistered, sessionExists } from '../connection/session.js';
import { addPremium, isPremiumNumber, removePremium, getStaff } from '../core/moderators.js';
import { JsonStore } from '../core/store.js';
import { logger } from '../core/logger.js';
import { cleanNumber, sleep } from '../core/utils.js';

const store = new JsonStore(path.join(config.paths.database, 'subbots.json'), { bots: {} });
const active = new Map();
let mainSock = null;
let messageHandler = null;

export function initSubbots({ sock, onMessage }) {
  mainSock = sock;
  messageHandler = onMessage;
}

export async function getSubbot(id) {
  const data = await store.get();
  return data.bots?.[cleanNumber(id)] || data.bots?.[id] || null;
}

export async function listSubbots(creator) {
  const data = await store.get();
  const bots = Object.values(data.bots || {});
  if (!creator) return bots;
  const number = cleanNumber(creator);
  return bots.filter((bot) => cleanNumber(bot.creator) === number);
}

export async function isSubbotActive(id) {
  return active.has(cleanNumber(id));
}

export async function detectTier(creator) {
  const number = cleanNumber(creator);
  if (number === config.ownerNumber) return 'owner';
  if (await isPremiumNumber('main', number)) return 'premium';
  return 'normal';
}

export async function canCreateSubbot(creator) {
  const tier = await detectTier(creator);
  const bots = await listSubbots(creator);
  const limit =
    tier === 'owner'
      ? config.maxSubbotsOwner
      : tier === 'premium'
        ? config.maxSubbotsPremium
        : config.maxSubbotsNormal;
  return { tier, count: bots.length, limit, allowed: bots.length < limit };
}

async function saveRecord(record) {
  return store.update((data) => {
    data.bots ??= {};
    data.bots[record.id] = { ...(data.bots[record.id] || {}), ...record };
    return data.bots[record.id];
  });
}

export async function createSubbot({ number, creator, notifyJid }) {
  const id = cleanNumber(number);
  if (!id || id.length < 8 || id.length > 15) {
    throw new Error('Número inválido. Usa código de país + número, sin espacios.');
  }
  if (id === config.ownerNumber) throw new Error('Ese número pertenece al owner principal.');
  if (id === cleanNumber(creator)) throw new Error('No puedes crear un subbot con tu propio número.');

  const { tier, allowed, limit, count } = await canCreateSubbot(creator);
  if (!allowed) {
    throw new Error(
      `Límite alcanzado para tu nivel ${tier.toUpperCase()}: ${count}/${limit} subbots.`,
    );
  }

  let record = await getSubbot(id);
  if (record && active.has(id)) {
    if (record.linked) throw new Error('Ese subbot ya está conectado.');
    throw new Error('Ese subbot ya está iniciando. Espera el código.');
  }

  record = {
    id,
    number: id,
    creator: cleanNumber(creator),
    tier,
    authDir: authDirFor(`sub:${id}`),
    createdAt: record?.createdAt || Date.now(),
    linked: Boolean(record?.linked),
    status: 'starting',
  };
  await saveRecord(record);

  let timeout;
  let resolveCode;
  const codePromise = new Promise((resolve) => {
    resolveCode = resolve;
    timeout = setTimeout(() => resolve(null), 30000);
  });

  const started = await startSubbot(record, {
    requestCode: true,
    notifyJid,
    onCode: (code) => {
      clearTimeout(timeout);
      resolveCode(code);
    },
  });

  if (!started) {
    clearTimeout(timeout);
    resolveCode(null);
  }
  const code = await codePromise;
  return { record: await getSubbot(id), code, tier, limit };
}

async function startSubbot(record, { requestCode = false, notifyJid, onCode, onStatus } = {}) {
  const id = record.id;
  if (active.has(id)) return true;
  const authDir = record.authDir || authDirFor(`sub:${id}`);
  const linked = await isRegistered(authDir);
  if (!requestCode && !linked) {
    logger.info({ id }, 'Subbot sin sesión vinculada; se omite el arranque');
    await saveRecord({ ...record, status: 'unlinked' });
    return false;
  }

  const sock = await createConnection({
    botId: `sub:${id}`,
    pairingNumber: id,
    authDir,
    onCode: async (code) => {
      await saveRecord({ ...record, status: 'pairing' });
      logger.info({ id, code }, 'Código de subbot generado');
      const target = notifyJid || record.notifyJid || `${record.creator}@s.whatsapp.net`;
      if (mainSock) {
        await mainSock
          .sendMessage(target, {
            text:
              `⚡ *BOTCRAFT BASE · SUBBOT*\n\n` +
              `Número: ${id}\n` +
              `Código de 8 dígitos: *${code}*\n\n` +
              `Ingrésalo en WhatsApp > Dispositivos vinculados > Vincular con número de teléfono.\n` +
              `El código caduca en pocos minutos.`,
          })
          .catch(() => {});
      }
      await onCode?.(code);
    },
    onStatus: async (status, meta = {}) => {
      if (status === 'open') {
        await saveRecord({ ...record, linked: true, status: 'connected', connectedAt: Date.now() });
        logger.info({ id }, 'Subbot conectado');
        if (mainSock) {
          await mainSock
            .sendMessage(`${record.creator}@s.whatsapp.net`, {
              text: `✅ Tu subbot *${id}* se conectó correctamente a BOTCRAFT BASE.`,
            })
            .catch(() => {});
        }
      } else if (status === 'logged-out') {
        await saveRecord({ ...record, status: 'logged-out' });
      } else if (status === 'disconnected') {
        await saveRecord({ ...record, status: 'reconnecting' });
      } else if (status === 'rate-limited') {
        await saveRecord({ ...record, status: 'rate-limited' });
      } else if (status === 'pairing-error') {
        await saveRecord({ ...record, status: 'pairing-error' });
      }
      await onStatus?.(status, meta);
    },
    onMessage: async (subSock, msg) => {
      if (!messageHandler) return;
      await messageHandler(subSock, msg, {
        id: `sub:${id}`,
        ownerNumber: record.creator,
        isSubbot: true,
        label: `SUBBOT ${id}`,
      });
    },
    onParticipants: undefined,
  });

  active.set(id, { sock, record });
  return true;
}

export async function stopSubbot(id, { removeRecord = false, deleteSession = false } = {}) {
  const key = cleanNumber(id);
  const entry = active.get(key);
  if (entry?.sock) {
    try {
      entry.sock.end(new Error('Subbot detenido por el owner'));
    } catch {
      // Ignorar.
    }
    active.delete(key);
  }
  const record = await getSubbot(key);
  if (deleteSession && record) {
    await rm(record.authDir || authDirFor(`sub:${key}`), { recursive: true, force: true });
  }
  if (removeRecord) {
    await store.update((data) => {
      if (data.bots) delete data.bots[key];
    });
  } else if (record) {
    await saveRecord({ ...record, status: 'stopped' });
  }
  return record;
}

export async function restartSubbot(id, { notifyJid } = {}) {
  const record = await getSubbot(id);
  if (!record) throw new Error('Subbot no encontrado');
  return startSubbot(record, { requestCode: true, notifyJid });
}

export async function autoStartSubbots() {
  if (!config.autoStartSubbots) return;
  const bots = await listSubbots();
  for (const record of bots) {
    try {
      if (record.linked && (await sessionExists(record.authDir || authDirFor(`sub:${record.id}`)))) {
        await startSubbot(record);
        await sleep(400);
      } else {
        await saveRecord({ ...record, status: 'unlinked' });
      }
    } catch (error) {
      logger.error({ id: record.id, err: error }, 'No se pudo iniciar subbot guardado');
    }
  }
}

export async function setPremium(number) {
  return addPremium('main', number);
}
export async function unsetPremium(number) {
  return removePremium('main', number);
}
export async function premiumList() {
  const staff = await getStaff('main');
  return staff.premium;
}
