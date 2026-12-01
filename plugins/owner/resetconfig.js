import { resetSettings } from '../../src/core/settings.js';

export default {
  name: 'resetconfig',
  aliases: ['reset'],
  category: 'owner',
  desc: 'Restaura la personalización sin tocar sesiones ni moderadores',
  usage: '.resetconfig',
  ownerOnly: true,
  async run(ctx) {
    const settings = await resetSettings(ctx.bot.id);
    await ctx.reply(
      `♻️ *CONFIGURACIÓN RESTAURADA*\n\n` +
        `Nombre: ${settings.botName}\n` +
        `Prefijo: ${settings.prefix}\n` +
        `Emoji: ${settings.emoji}\n` +
        `Owner visible: ${settings.ownerName}\n\n` +
        `🔒 Sesiones, subbots, moderadores y advertencias NO fueron borrados.`,
    );
  },
};
