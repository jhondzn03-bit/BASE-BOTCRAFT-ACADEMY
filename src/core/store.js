import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export class JsonStore {
  constructor(filePath, initialValue) {
    this.filePath = path.resolve(filePath);
    this.initialValue = initialValue;
    this.value = structuredClone(initialValue);
    this.loaded = false;
    this.queue = Promise.resolve();
  }

  async load() {
    if (this.loaded) return this.value;
    try {
      const raw = await readFile(this.filePath, 'utf8');
      this.value = raw.trim() ? JSON.parse(raw) : structuredClone(this.initialValue);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      this.value = structuredClone(this.initialValue);
      await this.persist(this.value);
    }
    this.loaded = true;
    return this.value;
  }

  async get() {
    await this.load();
    return structuredClone(this.value);
  }

  async update(mutator) {
    await this.load();
    const run = async () => {
      const draft = structuredClone(this.value);
      const result = await mutator(draft);
      await this.persist(draft);
      this.value = draft;
      return result;
    };
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => {});
    return next;
  }

  async persist(data) {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.${process.pid}.tmp`;
    await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(tmp, this.filePath);
  }
}
