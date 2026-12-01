import { config } from '../../config.js';
import { groupTargets, targetsMentions, targetsText } from '../../src/services/admin.js';
import { ensureTargetAllowed } from '../../src/services/admin.js';
import { applyWarning } from '../../src/services/warnings.js';

export default {
  name: 'warn',
  aliases: ['advertir'],
  category: 'admin',
  desc: 'Advierte a un usuario (expulsa al llegar al límite)',
  usage: '.warn @usuario [motivo]',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    const reason = ctx.text.trim() || 'Sin motivo especificado';
    for (const target of targets) await ensureTargetAllowed(ctx, target.jid);
    const results = [];
    for (const target of targets) {
      results.push({
        target,
        result: await applyWarning({
          sock: ctx.sock,
          jid: ctx.jid,
          targetJid: target.jid,
          reason,
          by: `@${ctx.senderNumber}`,
          limit: config.warnLimit,
        }),
      });
    }
    const lines = results
      .map(
        ({ target, result }) =>
          `• @${target.number}: ${result.total}/${result.limit}${result.removed ? ' · expulsado 🚪' : ''}`,
      )
      .join('\n');
    await ctx.reply(
      `⚠️ *ADVERTENCIA(S)*\n\n${lines}\n\nMotivo: ${reason}`,
      { mentions: targetsMentions(targets) },
    );
  },
};
