import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { CATEGORIES, registry } from '../src/core/registry.js';
import { loadPlugins } from '../src/core/loader.js';
import { getSettings } from '../src/core/settings.js';
import { authDirFor, sessionExists } from '../src/connection/session.js';

const webDir = path.dirname(fileURLToPath(import.meta.url));
const startedAt = Date.now();
const port = Number.parseInt(process.env.WEB_PORT || '3000', 10);
const host = process.env.WEB_HOST || '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'content-security-policy':
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
};

const pkgPath = path.join(config.rootDir, 'package.json');
const packageInfo = JSON.parse(await readFile(pkgPath, 'utf8'));
const plugins = await loadPlugins(path.join(config.rootDir, 'plugins'), registry);

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  response.end(JSON.stringify(payload));
}

async function statusPayload() {
  const settings = await getSettings('main');
  const categories = registry.byCategory();
  return {
    name: settings.botName || config.botName,
    developer: config.developer,
    prefix: settings.prefix || config.prefix,
    version: packageInfo.version,
    node: process.version,
    plugins,
    commands: registry.list().length,
    categories: categories.size,
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    startedAt: new Date(startedAt).toISOString(),
    mainSession: await sessionExists(authDirFor('main')),
    repoUrl: config.repoUrl || '',
  };
}

function commandsPayload() {
  const commands = registry.list().map((command) => ({
    name: command.name,
    aliases: command.aliases,
    category: command.category,
    desc: command.desc,
    usage: command.usage,
    badges: [
      command.ownerOnly ? 'OWNER' : '',
      command.modOnly ? 'MOD' : '',
      command.premiumOnly ? 'PREMIUM' : '',
      command.adminOnly ? 'ADMIN' : '',
      command.groupOnly ? 'GRUPO' : '',
    ].filter(Boolean),
  }));
  const categories = [...registry.byCategory()].map(([key, list]) => ({
    key,
    title: CATEGORIES[key]?.title || key.toUpperCase(),
    emoji: CATEGORIES[key]?.emoji || '',
    commands: list.map((command) => ({
      name: command.name,
      desc: command.desc,
      usage: command.usage,
    })),
  }));
  return { commands, categories };
}

async function serveStatic(request, response, pathname) {
  const relative = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html';
  let filePath = path.resolve(webDir, relative);
  if (filePath !== webDir && !filePath.startsWith(`${webDir}${path.sep}`)) {
    response.writeHead(403, SECURITY_HEADERS);
    response.end('Prohibido');
    return;
  }

  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = path.join(filePath, 'index.html');
    const body = await readFile(filePath);
    response.writeHead(200, {
      ...SECURITY_HEADERS,
      'content-type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'cache-control': filePath.endsWith('index.html') ? 'no-store' : 'public, max-age=3600',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404, { ...SECURITY_HEADERS, 'content-type': 'text/plain; charset=utf-8' });
    response.end('No encontrado');
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    if (url.pathname === '/api/status') return sendJson(response, 200, await statusPayload());
    if (url.pathname === '/api/commands') return sendJson(response, 200, commandsPayload());
    if (url.pathname === '/api/health') return sendJson(response, 200, { ok: true });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { ...SECURITY_HEADERS, allow: 'GET, HEAD' });
      response.end('Método no permitido');
      return;
    }
    return await serveStatic(request, response, url.pathname);
  } catch (error) {
    console.error('Error en el panel web:', error);
    if (!response.headersSent) {
      response.writeHead(500, { ...SECURITY_HEADERS, 'content-type': 'text/plain; charset=utf-8' });
    }
    response.end('Error interno del panel');
  }
});

server.listen(port, host, () => {
  const displayHost = host === '0.0.0.0' ? 'localhost' : host;
  console.log(`BOTCRAFT BASE · panel web en http://${displayHost}:${port}`);
  console.log(`Comandos disponibles: ${registry.list().length}`);
});

function shutdown(signal) {
  console.log(`\nCerrando panel web (${signal})...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
