import {
  changeAdmin,
  ensureBotAdmin,
  groupTargets,
  targetsMentions,
  targetsText,
} from '../../src/services/admin.js';

export default {
  name: 'demote',
  aliases: ['degradar'],
  category: 'admin',
  desc: 'Quita el rango de administrador',
  usage: '.demote @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    await ensureBotAdmin(ctx);
    await changeAdmin(ctx, targets, 'demote');
    await ctx.reply(`⬇️ *ADMIN DEGRADADO(S)*\n\n${targetsText(targets)}`, {
      mentions: targetsMentions(targets),
    });
  },
};
