import { config } from '../../config.js';
import { registry } from '../../src/core/registry.js';
import { getSettings } from '../../src/core/settings.js';
import { uptime } from '../../src/core/time.js';

export default {
  name: 'botinfo',
  aliases: ['info', 'infobot'],
  category: 'info',
  desc: 'Información técnica de BOTCRAFT BASE',
  usage: '.botinfo',
  async run(ctx) {
    const settings = await getSettings(ctx.bot.id);
    await ctx.reply(
      `⚡ *BOTCRAFT BASE*\n` +
        `🎓 Desarrollador: ${config.developer}\n` +
        `🧩 Comandos: ${registry.list().length}\n` +
        `🛠️ Motor: Node.js ${process.version} + Baileys\n` +
        `🔋 Activo: ${uptime()}\n` +
        `⚙️ Prefijo: ${settings.prefix}\n` +
        `👑 Owner: ${settings.ownerName}\n` +
        `🤖 Tipo: ${ctx.bot.isSubbot ? 'SUBBOT' : 'BOT PRINCIPAL'}\n` +
        `🌐 Zona horaria: ${config.timezone}\n\n` +
        `📚 Proyecto educativo de BOTCRAFT ACADEMY.`,
    );
  },
};
