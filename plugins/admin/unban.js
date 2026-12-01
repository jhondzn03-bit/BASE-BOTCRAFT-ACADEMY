import { UserError } from '../../src/core/errors.js';
import { cleanNumber } from '../../src/core/utils.js';
import { removeBan } from '../../src/services/groups.js';

export default {
  name: 'unban',
  category: 'admin',
  desc: 'Quita el ban de un usuario',
  usage: '.unban @usuario | número',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const target = ctx.targets()[0]?.number || ctx.args.map(cleanNumber).find((n) => n.length >= 8);
    if (!target) throw new UserError('Indica el usuario a desbanear.');
    await removeBan(ctx.jid, target);
    await ctx.reply(`✅ @${target} ya puede volver a entrar al grupo.`, {
      mentions: [`${target}@s.whatsapp.net`],
    });
  },
};
