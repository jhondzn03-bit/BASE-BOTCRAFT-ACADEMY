import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';

export default {
  name: 'setownername',
  aliases: ['setowner'],
  category: 'owner',
  desc: 'Cambia el nombre visible del owner (no el número)',
  usage: '.setownername Nuevo nombre',
  ownerOnly: true,
  async run(ctx) {
    const value = ctx.text.trim().slice(0, 40);
    if (!value) throw new UserError('Escribe el nuevo nombre visible del owner.');
    await updateSettings(ctx.bot.id, { ownerName: value });
    await ctx.reply(
      `👑 Nombre del owner actualizado: *${value}*\n` +
        `🔒 El número del owner no se puede cambiar por seguridad.`,
    );
  },
};
