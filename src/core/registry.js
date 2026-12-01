export const CATEGORIES = {
  admin: { title: 'ADMINISTRACIÓN', emoji: '🛡️', order: 1 },
  owner: { title: 'OWNER', emoji: '👑', order: 2 },
  mod: { title: 'MODERADORES', emoji: '🔧', order: 3 },
  info: { title: 'INFORMACIÓN', emoji: 'ℹ️', order: 4 },
  stickers: { title: 'STICKERS', emoji: '🎨', order: 5 },
  downloads: { title: 'DESCARGAS', emoji: '📥', order: 6 },
  fun: { title: 'DIVERSIÓN', emoji: '🎲', order: 7 },
};

export class CommandRegistry {
  constructor() {
    this.commands = new Map();
  }

  register(command) {
    if (!command || typeof command.name !== 'string' || typeof command.run !== 'function') {
      throw new TypeError('Plugin inválido: se requiere "name" y "run"');
    }
    const entry = {
      aliases: [],
      category: 'info',
      desc: '',
      usage: '',
      ownerOnly: false,
      modOnly: false,
      adminOnly: false,
      groupOnly: false,
      mainOnly: false,
      premiumOnly: false,
      hidden: false,
      ...command,
    };
    entry.name = entry.name.toLowerCase();
    entry.aliases = entry.aliases.map((alias) => String(alias).toLowerCase());
    for (const key of [entry.name, ...entry.aliases]) {
      if (this.commands.has(key)) throw new Error(`Comando duplicado: ${key}`);
    }
    for (const key of [entry.name, ...entry.aliases]) this.commands.set(key, entry);
    return entry;
  }

  registerMany(commands = []) {
    for (const command of commands.flat()) this.register(command);
  }

  get(name) {
    if (!name) return undefined;
    return this.commands.get(String(name).toLowerCase());
  }

  list() {
    return [...new Set(this.commands.values())];
  }

  byCategory() {
    const groups = new Map();
    for (const command of this.list()) {
      if (command.hidden) continue;
      if (!groups.has(command.category)) groups.set(command.category, []);
      groups.get(command.category).push(command);
    }
    for (const list of groups.values()) list.sort((a, b) => a.name.localeCompare(b.name));
    return new Map(
      [...groups.entries()].sort(
        ([a], [b]) => (CATEGORIES[a]?.order ?? 99) - (CATEGORIES[b]?.order ?? 99),
      ),
    );
  }
}

export const registry = new CommandRegistry();
