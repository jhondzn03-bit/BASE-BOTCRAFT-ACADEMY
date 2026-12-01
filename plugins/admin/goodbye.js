import { requireGroup } from '../../src/services/admin.js';
import {
  DEFAULT_GOODBYE,
  getGroupSettings,
  updateGroupSettings,
} from '../../src/services/groups.js';

export default {
  name: 'goodbye',
  aliases: ['despedida'],
  category: 'admin',
  desc: 'Activa, desactiva o personaliza la despedida',
  usage: '.goodbye on|off|status|set texto|reset',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const action = (ctx.args[0] || 'status').toLowerCase();
    const settings = await getGroupSettings(ctx.jid);
    if (action === 'on' || action === 'off') {
      await updateGroupSettings(ctx.jid, {
        goodbye: { ...settings.goodbye, enabled: action === 'on' },
      });
      await ctx.reply(
        action === 'on'
          ? '✅ Despedida activada.\nVariables: {user}, {group}, {count}, {desc}'
          : '❌ Despedida desactivada.',
      );
      return;
    }
    if (action === 'set') {
      const text = ctx.text.replace(/^set\s+/i, '').trim();
      if (!text) throw new Error('Escribe el mensaje después de "set".');
      await updateGroupSettings(ctx.jid, {
        goodbye: { enabled: true, text: text.slice(0, 600) },
      });
      await ctx.reply(`✅ Despedida personalizada y activada:\n\n${text}`);
      return;
    }
    if (action === 'reset') {
      await updateGroupSettings(ctx.jid, {
        goodbye: { enabled: settings.goodbye.enabled, text: DEFAULT_GOODBYE },
      });
      await ctx.reply('♻️ Mensaje de despedida restaurado.');
      return;
    }
    await ctx.reply(
      `👋 *DESPEDIDA*\n\n` +
        `Estado: ${settings.goodbye.enabled ? '✅ activa' : '❌ desactivada'}\n` +
        `Mensaje:\n${settings.goodbye.text}\n\n` +
        `Opciones: .goodbye on | off | set texto | reset`,
    );
  },
};
