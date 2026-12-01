import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';

export default {
  name: 'setbio',
  aliases: ['setstatus'],
  category: 'mod',
  desc: 'Cambia la biografía/estado del bot',
  usage: '.setbio Nueva biografía',
  modOnly: true,
  async run(ctx) {
    const value = ctx.text.trim().slice(0, 139);
    if (!value) throw new UserError('Escribe la nueva biografía del bot.');
    await updateSettings(ctx.bot.id, { bio: value });
    const updated = await ctx.sock
      .updateProfileStatus(value)
      .then(() => true)
      .catch(() => false);
    await ctx.reply(
      `📝 Biografía guardada: *${value}*\n${updated ? '✅ También se actualizó en WhatsApp.' : '⚠️ Se guardó en el bot, pero WhatsApp rechazó el cambio de estado.'}`,
    );
  },
};
