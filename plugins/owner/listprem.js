import { premiumList } from '../../src/subbots/manager.js';

export default {
  name: 'listprem',
  aliases: ['premiumlist'],
  category: 'owner',
  desc: 'Lista los usuarios premium',
  usage: '.listprem',
  ownerOnly: true,
  mainOnly: true,
  async run(ctx) {
    const list = await premiumList();
    const text = list.length
      ? list.map((number, index) => `${index + 1}. @${number}`).join('\n')
      : 'No hay usuarios premium registrados.';
    await ctx.reply(`💎 *USUARIOS PREMIUM*\n\n${text}`, {
      mentions: list.map((number) => `${number}@s.whatsapp.net`),
    });
  },
};
