import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { config } from '../config.js';
import { registry } from '../src/core/registry.js';
import { loadPlugins } from '../src/core/loader.js';
import { ensureSessionsLayout } from '../src/connection/session.js';
import { getSettings } from '../src/core/settings.js';
import { getStaff } from '../src/core/moderators.js';
import { hasFfmpeg } from '../src/services/sticker.js';
import { hasYtDlp } from '../src/services/downloads.js';

const run = promisify(execFile);

async function main() {
  await ensureSessionsLayout();
  const loaded = await loadPlugins(config.paths.plugins, registry);
  const commands = registry.list();
  const settings = await getSettings('main');
  const staff = await getStaff('main');
  const ffmpeg = await hasFfmpeg();
  const ytdlp = await hasYtDlp();
  let node = '';
  try {
    node = (await run('node', ['--version'])).stdout.trim();
  } catch {
    node = process.version;
  }

  console.log('BOTCRAFT BASE · VERIFICACIÓN');
  console.log('────────────────────────────');
  console.log(`Node: ${node}`);
  console.log(`Bot: ${settings.botName}`);
  console.log(`Owner: ${config.ownerNumber}`);
  console.log(`Prefijo: ${settings.prefix}`);
  console.log(`Plugins cargados: ${loaded}`);
  console.log(`Comandos registrados: ${commands.length}`);
  console.log(`Mods: ${staff.mods.length} | Premium: ${staff.premium.length}`);
  console.log(`ffmpeg: ${ffmpeg ? 'OK' : 'NO ENCONTRADO'}`);
  console.log(`yt-dlp: ${ytdlp ? 'OK' : 'NO ENCONTRADO'}`);
  console.log('');
  for (const [category, list] of registry.byCategory()) {
    console.log(`[${category}] ${list.length} comandos: ${list.map((c) => c.name).join(', ')}`);
  }
  if (!ffmpeg) {
    console.log('\nAviso: instala ffmpeg con "pkg install ffmpeg" para stickers de video y conversiones.');
  }
  if (!ytdlp) {
    console.log('Aviso: instala yt-dlp con "pkg install yt-dlp" o "pip install yt-dlp" para .play/.video.');
  }
  console.log('\nEntorno listo.');
}

main().catch((error) => {
  console.error('Error en la verificación:', error);
  process.exit(1);
});
