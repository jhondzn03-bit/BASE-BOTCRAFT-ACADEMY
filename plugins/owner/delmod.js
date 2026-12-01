import { UserError } from '../../src/core/errors.js';
import { removeMod } from '../../src/core/moderators.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'delmod',
  aliases: ['rmmod', 'removemod'],
  category: 'owner',
  desc: 'Quita un moderador',
  usage: '.delmod @usuario | número',
  ownerOnly: true,
  async run(ctx) {
    const target = ctx.targets()[0]?.number || ctx.args.map(cleanNumber).find((n) => n.length >= 8);
    if (!target) throw new UserError('Menciona, responde o escribe el número del MOD a quitar.');
    const staff = await removeMod(ctx.bot.id, target);
    await ctx.reply(
      `🔧 El número @${target} ya no es MOD.\nMods restantes: ${staff.mods.length}`,
      { mentions: [`${target}@s.whatsapp.net`] },
    );
  },
};
