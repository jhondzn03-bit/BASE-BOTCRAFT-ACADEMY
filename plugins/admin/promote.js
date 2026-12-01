import {
  changeAdmin,
  ensureBotAdmin,
  groupTargets,
  targetsMentions,
  targetsText,
} from '../../src/services/admin.js';

export default {
  name: 'promote',
  aliases: ['promover'],
  category: 'admin',
  desc: 'Promueve a administrador del grupo',
  usage: '.promote @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    await ensureBotAdmin(ctx);
    await changeAdmin(ctx, targets, 'promote');
    await ctx.reply(`⭐ *ADMIN PROMOVIDO(S)*\n\n${targetsText(targets)}`, {
      mentions: targetsMentions(targets),
    });
  },
};
