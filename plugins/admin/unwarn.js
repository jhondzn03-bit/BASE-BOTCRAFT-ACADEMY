import { config } from '../../config.js';
import { clearWarns, getWarns } from '../../src/services/groups.js';
import { groupTargets, targetsMentions, targetsText } from '../../src/services/admin.js';

export default {
  name: 'unwarn',
  aliases: ['quitarwarn'],
  category: 'admin',
  desc: 'Quita una advertencia (o todas con all)',
  usage: '.unwarn @usuario [all]',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    const all = ctx.args.some((arg) => ['all', 'todas', 'todo'].includes(arg.toLowerCase()));
    const lines = [];
    for (const target of targets) {
      await clearWarns(ctx.jid, target.jid, all);
      const remaining = await getWarns(ctx.jid, target.jid);
      lines.push(`• @${target.number}: ${remaining.length}/${config.warnLimit}`);
    }
    await ctx.reply(`✅ *ADVERTENCIA(S) ELIMINADA(S)*\n\n${lines.join('\n')}`, {
      mentions: targetsMentions(targets),
    });
  },
};
