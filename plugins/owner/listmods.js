import { getStaff } from '../../src/core/moderators.js';

export default {
  name: 'listmods',
  aliases: ['mods', 'staff'],
  category: 'owner',
  desc: 'Lista los moderadores permanentes',
  usage: '.listmods',
  modOnly: true,
  async run(ctx) {
    const staff = await getStaff(ctx.bot.id);
    const mods = staff.mods.length
      ? staff.mods.map((number, index) => `${index + 1}. @${number}`).join('\n')
      : 'Sin moderadores registrados.';
    const mentions = staff.mods.map((number) => `${number}@s.whatsapp.net`);
    await ctx.reply(
      `🔧 *MODERADORES DE BOTCRAFT BASE*\n\n` +
        `👑 OWNER: @${ctx.access.ownerNumber}\n` +
        `${mods}\n\n` +
        `💎 Premium (subbots): ${staff.premium.length}`,
      { mentions: [`${ctx.access.ownerNumber}@s.whatsapp.net`, ...mentions] },
    );
  },
};
