import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { loadPlugins } from '../src/core/loader.js';
import { registry, CATEGORIES } from '../src/core/registry.js';
import { getSettings } from '../src/core/settings.js';

const pkg = JSON.parse(await readFile(path.join(config.rootDir, 'package.json'), 'utf8'));
const loaded = await loadPlugins(path.join(config.rootDir, 'plugins'), registry);
const settings = await getSettings('main');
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
const status = {
  name: settings.botName || config.botName,
  developer: config.developer,
  prefix: settings.prefix || config.prefix,
  version: pkg.version,
  node: process.version,
  plugins: loaded,
  commands: commands.length,
  categories: categories.length,
  uptimeSeconds: 0,
  mainSession: true,
  apiLabel: 'Demo estática',
  repoUrl: config.repoUrl || 'https://github.com/jhondzn03-bit/BASE-BOTCRAFT-ACADEMY',
};
const output = path.join(config.rootDir, 'docs', 'data.js');
await mkdir(path.dirname(output), { recursive: true });
await writeFile(
  output,
  `window.BOTCRAFT_DATA = ${JSON.stringify({ status, commands, categories }, null, 2)};\n`,
  'utf8',
);
console.log(`Datos web exportados: ${output} (${commands.length} comandos)`);
