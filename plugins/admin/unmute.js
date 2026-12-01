import { groupTargets, targetsMentions, targetsText } from '../../src/services/admin.js';
import { removeMute } from '../../src/services/groups.js';

export default {
  name: 'unmute',
  aliases: ['dessilenciar'],
  category: 'admin',
  desc: 'Quita el silencio a un usuario',
  usage: '.unmute @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    for (const target of targets) await removeMute(ctx.jid, target.jid);
    await ctx.reply(`🔊 *DESILENCIADO(S)*\n\n${targetsText(targets)}`, {
      mentions: targetsMentions(targets),
    });
  },
};
