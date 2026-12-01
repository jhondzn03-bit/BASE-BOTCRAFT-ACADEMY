import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';

export default {
  name: 'setprefix',
  aliases: ['prefix'],
  category: 'owner',
  desc: 'Cambia el prefijo de comandos',
  usage: '.setprefix #',
  ownerOnly: true,
  async run(ctx) {
    const value = (ctx.args[0] || '').trim();
    if (!value || value.length > 3 || /\s/.test(value)) {
      throw new UserError('El prefijo debe tener entre 1 y 3 caracteres y no contener espacios.');
    }
    await updateSettings(ctx.bot.id, { prefix: value });
    await ctx.reply(
      `⚡ Prefijo actualizado a *${value}*\nEjemplo: ${value}menu\n\n(Se mantiene después de reiniciar)`,
    );
  },
};
