import { cp, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../../config.js';

export function authDirFor(botId = 'main') {
  if (botId === 'main') return path.join(config.paths.sessions, 'main');
  return path.join(config.paths.sessions, 'subbots', botId.replace(/^sub:/, ''));
}

export async function ensureSessionsLayout() {
  await mkdir(path.join(config.paths.sessions, 'main'), { recursive: true });
  await mkdir(path.join(config.paths.sessions, 'subbots'), { recursive: true });
  await mkdir(path.join(config.paths.sessions, 'backups'), { recursive: true });
  await mkdir(config.paths.database, { recursive: true });
  await mkdir(config.paths.temp, { recursive: true });
}

export async function sessionExists(authDir) {
  try {
    await stat(path.join(authDir, 'creds.json'));
    return true;
  } catch {
    return false;
  }
}

export async function isRegistered(authDir) {
  try {
    const raw = JSON.parse(await readFile(path.join(authDir, 'creds.json'), 'utf8'));
    return Boolean(raw.registered && raw.me?.id);
  } catch {
    return false;
  }
}

export async function backupSession(botId, authDir) {
  try {
    const backupDir = path.join(config.paths.sessions, 'backups', botId.replace(/^sub:/, 'sub-'));
    await mkdir(backupDir, { recursive: true });
    await cp(authDir, backupDir, { recursive: true, force: true });
  } catch {
    // La protección de sesión nunca debe tumbar la conexión.
  }
}

export async function writePairingNote(label, code) {
  try {
    await mkdir(config.paths.sessions, { recursive: true });
    await writeFile(
      path.join(config.paths.sessions, `${label.replace(/[^\w.-]+/g, '_')}-pairing.txt`),
      `Código de emparejamiento de ${label}: ${code}\nGenerado: ${new Date().toISOString()}\nEste código caduca en pocos minutos.\n`,
      'utf8',
    );
  } catch {
    // Opcional.
  }
}
