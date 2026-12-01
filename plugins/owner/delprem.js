import { UserError } from '../../src/core/errors.js';
import { unsetPremium } from '../../src/subbots/manager.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'delprem',
  aliases: ['delpremium'],
  category: 'owner',
  desc: 'Quita el nivel premium',
  usage: '.delprem @usuario | número',
  ownerOnly: true,
  mainOnly: true,
  async run(ctx) {
    const target = ctx.targets()[0]?.number || ctx.args.map(cleanNumber).find((n) => n.length >= 8);
    if (!target) throw new UserError('Indica el número a quitar de premium.');
    const staff = await unsetPremium(target);
    await ctx.reply(`💎 @${target} ya no es premium.\nTotal premium: ${staff.premium.length}`, {
      mentions: [`${target}@s.whatsapp.net`],
    });
  },
};
