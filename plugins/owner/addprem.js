import { UserError } from '../../src/core/errors.js';
import { setPremium } from '../../src/subbots/manager.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'addprem',
  aliases: ['setprem', 'addpremium'],
  category: 'owner',
  desc: 'Da nivel premium para subbots',
  usage: '.addprem @usuario | número',
  ownerOnly: true,
  mainOnly: true,
  async run(ctx) {
    const target = ctx.targets()[0]?.number || ctx.args.map(cleanNumber).find((n) => n.length >= 8);
    if (!target) throw new UserError('Indica el número que será premium.');
    const staff = await setPremium(target);
    await ctx.reply(
      `💎 *PREMIUM ACTIVADO*\n\n@${target} ahora puede crear hasta 3 subbots.\nTotal premium: ${staff.premium.length}`,
      { mentions: [`${target}@s.whatsapp.net`] },
    );
  },
};
