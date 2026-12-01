import { groupTargets, targetsMentions, targetsText } from '../../src/services/admin.js';
import { addMute } from '../../src/services/groups.js';

export default {
  name: 'mute',
  aliases: ['silenciar'],
  category: 'admin',
  desc: 'Silencia a un usuario (el bot borra sus mensajes)',
  usage: '.mute @usuario',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const targets = groupTargets(ctx);
    for (const target of targets) await addMute(ctx.jid, target.jid);
    await ctx.reply(
      `🔇 *SILENCIADO(S)*\n\n${targetsText(targets)}\nSus mensajes serán eliminados.`,
      { mentions: targetsMentions(targets) },
    );
  },
};
