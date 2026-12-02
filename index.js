import path from 'node:path';
import { config } from './config.js';
import { logger } from './src/core/logger.js';
import { registry } from './src/core/registry.js';
import { loadPlugins } from './src/core/loader.js';
import { getSettings } from './src/core/settings.js';
import { authDirFor, ensureSessionsLayout, writePairingNote } from './src/connection/session.js';
import { createConnection } from './src/connection/connect.js';
import { handleMessage } from './src/handlers/message.js';
import { handleGroupParticipants } from './src/handlers/events.js';
import { autoStartSubbots, initSubbots } from './src/subbots/manager.js';

async function boot() {
  await ensureSessionsLayout();
  const loaded = await loadPlugins(config.paths.plugins, registry);
  const settings = await getSettings('main');
  logger.info(
    { commands: registry.list().length, plugins: loaded, bot: settings.botName },
    '⚡ BOTCRAFT BASE iniciado',
  );

  const mainBot = {
    id: 'main',
    ownerNumber: config.ownerNumber,
    isSubbot: false,
    label: settings.botName,
  };

  const sock = await createConnection({
    botId: 'main',
    pairingNumber: config.pairingNumber,
    forcePairing: config.forcePairing,
    authDir: authDirFor('main'),
    onCode: async (code) => {
      await writePairingNote('main', code);
      console.log('\n╔══════════════════════════════════════════╗');
      console.log('║        BOTCRAFT BASE · PAIRING CODE       ║');
      console.log('╠══════════════════════════════════════════╣');
      console.log(`║  CÓDIGO: ${code}                           ║`);
      console.log('║  WhatsApp > Dispositivos vinculados       ║');
      console.log('║  > Vincular con número de teléfono        ║');
      console.log('╚══════════════════════════════════════════╝\n');
    },
    onStatus: async (status, meta) => {
      logger.info({ status, botId: 'main' }, 'Estado de conexión');
      if (status === 'open') {
        await autoStartSubbots().catch((error) => {
          logger.error({ err: error }, 'Error iniciando subbots');
        });
      }
    },
    onMessage: async (socket, msg) => {
      await handleMessage(socket, msg, mainBot, { registry, logger });
    },
    onParticipants: async (socket, update) => {
      await handleGroupParticipants(socket, update);
    },
  });

  initSubbots({
    sock,
    onMessage: async (socket, msg, bot) => {
      await handleMessage(socket, msg, bot, { registry, logger });
    },
  });

  process.on('unhandledRejection', (error) => {
    logger.error({ err: error }, 'Promesa rechazada sin manejar');
  });
  process.on('uncaughtException', (error) => {
    logger.error({ err: error }, 'Excepción no capturada');
  });
  process.on('SIGINT', () => {
    logger.info('Cerrando BOTCRAFT BASE. Las sesiones quedan guardadas.');
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    logger.info('Cerrando BOTCRAFT BASE. Las sesiones quedan guardadas.');
    process.exit(0);
  });

  return sock;
}

boot().catch((error) => {
  logger.fatal({ err: error }, 'No se pudo iniciar BOTCRAFT BASE');
  console.error(error);
  process.exit(1);
});
