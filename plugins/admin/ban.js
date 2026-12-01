import {
  ensureBotAdmin,
  groupTargets,
  removeParticipant,
  targetsMentions,
  targetsText,
} from '../../src/services/admin.js';

export default {
  name: 'ban',
  category: 'admin',
  desc: 'Banea y expulsa a un usuario del grupo',
  usage: '.ban @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    await ensureBotAdmin(ctx);
    await removeParticipant(ctx, targets, { ban: true, reason: 'Ban manual' });
    await ctx.reply(
      `🚫 *BANEADO(S)*\n\n${targetsText(targets)}\nNo podrán volver a entrar al grupo.`,
      { mentions: targetsMentions(targets) },
    );
  },
};
