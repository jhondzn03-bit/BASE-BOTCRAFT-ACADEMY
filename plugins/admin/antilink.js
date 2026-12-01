import { requireGroup } from '../../src/services/admin.js';
import { getGroupSettings, updateGroupSettings } from '../../src/services/groups.js';

export default {
  name: 'antilink',
  aliases: ['antienlaces'],
  category: 'admin',
  desc: 'Activa o desactiva el bloqueo de enlaces',
  usage: '.antilink on|off|status',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const action = (ctx.args[0] || 'status').toLowerCase();
    const settings = await getGroupSettings(ctx.jid);
    if (action === 'on' || action === 'off') {
      await updateGroupSettings(ctx.jid, { antilink: action === 'on' });
      await ctx.reply(
        action === 'on'
          ? '🔗 Antilink activado. Los enlaces de usuarios serán borrados y advertidos.'
          : '🔓 Antilink desactivado.',
      );
      return;
    }
    await ctx.reply(
      `🔗 *ANTILINK*\n\nEstado: ${settings.antilink ? '✅ activo' : '❌ desactivado'}\n` +
        `Uso: .antilink on | off`,
    );
  },
};
