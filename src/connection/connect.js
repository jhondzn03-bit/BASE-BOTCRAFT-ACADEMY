import QRCode from 'qrcode';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { config, resolveWaVersion } from '../../config.js';
import { logger } from '../core/logger.js';
import { sleep } from '../core/utils.js';
import { backupSession } from './session.js';

export function normalizePairingNumber(value = '') {
  return String(value).replace(/\D/g, '');
}

export function isValidPairingNumber(number) {
  return number.length >= 8 && number.length <= 15;
}

export async function createConnection({
  botId = 'main',
  pairingNumber = '',
  authDir,
  onMessage,
  onCode,
  onStatus,
  onQR,
  onParticipants,
  forcePairing = false,
} = {}) {
  const number = normalizePairingNumber(pairingNumber);
  if (number && !isValidPairingNumber(number)) {
    throw new Error('Número inválido: usa código de país + número, solo dígitos (8 a 15).');
  }
  await mkdir(authDir, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  if (forcePairing) {
    state.creds.registered = false;
    state.creds.me = undefined;
    state.creds.pairingCode = undefined;
  }

  let version = resolveWaVersion();
  if (!version) {
    try {
      const latest = await fetchLatestBaileysVersion();
      version = latest.version;
      logger.info({ version }, 'Usando la versión más reciente de WhatsApp Web');
    } catch (error) {
      version = [2, 3000, 1056616254];
      logger.warn({ err: error }, 'No se pudo consultar la última versión; usando respaldo');
    }
  }
  const seen = new Set();
  let generation = 0;
  let reconnecting = false;
  let attempts = 0;
  let codeIssuedAt = null;
  let cooldownUntil = 0;

  const startSocket = async () => {
    generation += 1;
    const currentGeneration = generation;
    let codeRequested = false;
    if (!state.creds.registered) {
      state.creds.me = undefined;
      state.creds.pairingCode = undefined;
      codeIssuedAt = null;
    }

    const sock = makeWASocket({
      version,
      auth: state,
      logger,
      browser: Browsers.windows('Chrome'),
      syncFullHistory: false,
      getMessage: async () => undefined,
      keepAliveIntervalMs: 120000,
      markOnlineOnConnect: false,
    });

    sock.ev.on('creds.update', saveCreds);

    const requestCode = async () => {
      if (
        codeRequested ||
        currentGeneration !== generation ||
        !number ||
        state.creds.registered ||
        Date.now() < cooldownUntil ||
        (state.creds.pairingCode && codeIssuedAt && Date.now() - codeIssuedAt < 180000)
      ) {
        return;
      }
      codeRequested = true;
      try {
        const code = await sock.requestPairingCode(number);
        codeIssuedAt = Date.now();
        logger.info({ botId, code }, 'Código de emparejamiento generado');
        await onCode?.(code, sock);
      } catch (error) {
        const status = error?.output?.statusCode ?? error?.data;
        if (status === 429 || error?.message === 'rate-overlimit') {
          cooldownUntil = Date.now() + 15 * 60 * 1000;
          logger.warn({ botId }, 'WhatsApp limitó los códigos; espera 15 minutos');
          await onStatus?.('rate-limited', { botId, error });
          return;
        }
        codeRequested = false;
        logger.error({ botId, err: error }, 'No se pudo solicitar el código');
        await onStatus?.('pairing-error', { botId, error });
      }
    };

    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
      if (currentGeneration !== generation) return;

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const loggedOut = statusCode === DisconnectReason.loggedOut;
        const restartRequired = statusCode === DisconnectReason.restartRequired;
        const expired = codeIssuedAt && Date.now() - codeIssuedAt > 180000;

        if (expired) {
          state.creds.pairingCode = undefined;
          codeIssuedAt = null;
          await saveCreds().catch(() => {});
        }

        await onStatus?.(loggedOut ? 'logged-out' : 'disconnected', { botId, statusCode });
        logger.warn({ botId, statusCode, restartRequired }, 'Conexión cerrada; reconectando');

        if (loggedOut) {
          if (!state.creds.registered && number && attempts < 5) {
            logger.warn({ botId }, 'Pairing rechazado o incompleto; se intentará de nuevo');
            if (!reconnecting) {
              reconnecting = true;
              attempts += 1;
              await sleep(3000);
              reconnecting = false;
              await startSocket().catch((error) => {
                logger.error({ botId, err: error }, 'Fallo al reintentar el pairing');
              });
            }
            return;
          }
          logger.error(
            { botId },
            'Sesión cerrada por WhatsApp. La sesión NO se borra: vuelve a vincular cuando quieras.',
          );
          return;
        }

        if (!reconnecting) {
          reconnecting = true;
          attempts += 1;
          const wait = expired || restartRequired
            ? 500
            : Math.min(2000 * 2 ** Math.min(attempts - 1, 5), 60000);
          await sleep(wait);
          reconnecting = false;
          await startSocket().catch((error) => {
            logger.error({ botId, err: error }, 'Fallo al reconectar');
            setTimeout(() => startSocket().catch(() => {}), 5000);
          });
        }
        return;
      }

      if (qr) {
        if (number && !state.creds.registered) {
          await requestCode();
        } else if (!number) {
          const terminal = await QRCode.toString(qr, { type: 'terminal', small: true });
          logger.info(`Escanea este QR de ${botId}:\n${terminal}`);
          await Promise.resolve(onQR?.(qr, sock)).catch(() => {});
        }
      }

      if (connection === 'open') {
        attempts = 0;
        logger.info({ botId }, 'Conexión abierta');
        await backupSession(botId, authDir);
        await onStatus?.('open', { botId, sock });
      }
    });

    if (onParticipants) {
      sock.ev.on('group-participants.update', async (update) => {
        if (currentGeneration !== generation) return;
        try {
          await onParticipants(sock, update);
        } catch (error) {
          logger.error({ botId, err: error }, 'Error en group-participants.update');
        }
      });
    }

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (!onMessage) return;
      for (const msg of messages) {
        if (!msg?.message) continue;
        const id = msg.key?.id;
        if (id) {
          if (seen.has(id)) continue;
          seen.add(id);
          if (seen.size > 800) seen.delete(seen.values().next().value);
        }
        try {
          await onMessage(sock, msg, { botId, type });
        } catch (error) {
          logger.error({ botId, err: error }, 'Error procesando mensaje');
        }
      }
    });

    return sock;
  };

  return startSocket();
}

export function sessionLabel(botId) {
  return botId === 'main' ? 'principal' : `subbot ${botId.replace(/^sub:/, '')}`;
}

export function sessionPathFor(botId) {
  return path.join(config.paths.sessions, botId === 'main' ? 'main' : 'subbots', botId.replace(/^sub:/, ''));
}
