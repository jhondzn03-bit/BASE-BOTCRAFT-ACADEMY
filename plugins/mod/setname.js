import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';

export default {
  name: 'setname',
  category: 'mod',
  desc: 'Cambia el nombre visible del bot',
  usage: '.setname BOTCRAFT BASE',
  modOnly: true,
  async run(ctx) {
    const value = ctx.text.trim().slice(0, 40);
    if (!value) throw new UserError('Escribe el nuevo nombre del bot.');
    await updateSettings(ctx.bot.id, { botName: value });
    await ctx.sock.updateProfileName(value).catch(() => {});
    await ctx.reply(`⚡ Nombre del bot actualizado a *${value}*.`);
  },
};
