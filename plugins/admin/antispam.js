import { requireGroup } from '../../src/services/admin.js';
import { getGroupSettings, updateGroupSettings } from '../../src/services/groups.js';

export default {
  name: 'antispam',
  aliases: ['antiflood'],
  category: 'admin',
  desc: 'Activa o desactiva la protección anti-spam',
  usage: '.antispam on|off|status',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const action = (ctx.args[0] || 'status').toLowerCase();
    const settings = await getGroupSettings(ctx.jid);
    if (action === 'on' || action === 'off') {
      await updateGroupSettings(ctx.jid, { antispam: action === 'on' });
      await ctx.reply(
        action === 'on'
          ? '🚫 Antispam activado. El flood será borrado y advertido.'
          : '🔓 Antispam desactivado.',
      );
      return;
    }
    await ctx.reply(
      `🚫 *ANTISPAM*\n\nEstado: ${settings.antispam ? '✅ activo' : '❌ desactivado'}\n` +
        `Uso: .antispam on | off`,
    );
  },
};
