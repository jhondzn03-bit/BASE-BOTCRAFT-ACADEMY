import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';

export default {
  name: 'setemoji',
  category: 'mod',
  desc: 'Cambia el emoji de reacción del bot',
  usage: '.setemoji ⚡',
  modOnly: true,
  async run(ctx) {
    const value = (ctx.args[0] || ctx.text).trim();
    if (!value || [...value].length > 6) throw new UserError('Envía un emoji válido (máximo 6 caracteres).');
    await updateSettings(ctx.bot.id, { emoji: value });
    await ctx.react(value);
    await ctx.reply(`⚡ Emoji del bot actualizado a ${value}`);
  },
};
