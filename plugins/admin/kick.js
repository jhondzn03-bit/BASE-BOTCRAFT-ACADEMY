import {
  ensureBotAdmin,
  groupTargets,
  removeParticipant,
  targetsMentions,
  targetsText,
} from '../../src/services/admin.js';

export default {
  name: 'kick',
  aliases: ['expulsar'],
  category: 'admin',
  desc: 'Expulsa a un usuario del grupo',
  usage: '.kick @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    await ensureBotAdmin(ctx);
    await removeParticipant(ctx, targets);
    await ctx.reply(`👢 *EXPULSADO(S)*\n\n${targetsText(targets)}`, {
      mentions: targetsMentions(targets),
    });
  },
};
