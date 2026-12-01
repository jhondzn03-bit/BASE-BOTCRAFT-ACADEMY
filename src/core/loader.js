import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from './logger.js';

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  }
  return files;
}

export async function loadPlugins(rootDir, registry) {
  const files = (await walk(rootDir)).sort();
  let loaded = 0;
  for (const file of files) {
    try {
      const module = await import(pathToFileURL(file).href);
      const category = path.relative(rootDir, file).split(path.sep)[0];
      const exported = module.default ?? module.commands ?? module.plugins;
      if (!exported) {
        logger.warn({ file }, 'Plugin sin export default; se omite');
        continue;
      }
      const list = Array.isArray(exported) ? exported : [exported];
      for (const command of list) {
        registry.register({
          category,
          ...command,
          source: path.relative(process.cwd(), file),
        });
        loaded += 1;
      }
    } catch (error) {
      logger.error({ file, err: error }, 'No se pudo cargar el plugin');
      throw new Error(`Plugin inválido ${file}: ${error.message}`);
    }
  }
  return loaded;
}
