import { UserError } from '../../src/core/errors.js';
import { addMod } from '../../src/core/moderators.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'setmod',
  aliases: ['addmod'],
  category: 'owner',
  desc: 'Añade un moderador permanente',
  usage: '.setmod @usuario | número',
  ownerOnly: true,
  async run(ctx) {
    const target = ctx.targets()[0]?.number || ctx.args.map(cleanNumber).find((n) => n.length >= 8);
    if (!target) throw new UserError('Menciona, responde o escribe el número del nuevo MOD.');
    if (target === ctx.access.ownerNumber || target === ctx.bot.ownerNumber) {
      throw new UserError('Ese número ya es OWNER y no necesita ser MOD.');
    }
    const staff = await addMod(ctx.bot.id, target);
    await ctx.reply(
      `🔧 *MOD AGREGADO*\n\n` +
        `Número: @${target}\n` +
        `Nivel: MOD\n` +
        `Permisos: personalización autorizada y administración de grupos.\n` +
        `Total de mods: ${staff.mods.length}`,
      { mentions: [`${target}@s.whatsapp.net`] },
    );
  },
};
