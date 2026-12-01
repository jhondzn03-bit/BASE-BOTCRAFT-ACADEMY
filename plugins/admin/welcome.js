import { requireGroup } from '../../src/services/admin.js';
import {
  DEFAULT_WELCOME,
  getGroupSettings,
  updateGroupSettings,
} from '../../src/services/groups.js';

export default {
  name: 'welcome',
  aliases: ['bienvenida'],
  category: 'admin',
  desc: 'Activa, desactiva o personaliza la bienvenida',
  usage: '.welcome on|off|status|set texto|reset',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const action = (ctx.args[0] || 'status').toLowerCase();
    const settings = await getGroupSettings(ctx.jid);
    if (action === 'on' || action === 'off') {
      await updateGroupSettings(ctx.jid, {
        welcome: { ...settings.welcome, enabled: action === 'on' },
      });
      await ctx.reply(
        action === 'on'
          ? '✅ Bienvenida activada.\nVariables: {user}, {group}, {count}, {desc}'
          : '❌ Bienvenida desactivada.',
      );
      return;
    }
    if (action === 'set') {
      const text = ctx.text.replace(/^set\s+/i, '').trim();
      if (!text) throw new Error('Escribe el mensaje después de "set".');
      await updateGroupSettings(ctx.jid, {
        welcome: { enabled: true, text: text.slice(0, 600) },
      });
      await ctx.reply(`✅ Bienvenida personalizada y activada:\n\n${text}`);
      return;
    }
    if (action === 'reset') {
      await updateGroupSettings(ctx.jid, {
        welcome: { enabled: settings.welcome.enabled, text: DEFAULT_WELCOME },
      });
      await ctx.reply('♻️ Mensaje de bienvenida restaurado.');
      return;
    }
    await ctx.reply(
      `🚪 *BIENVENIDA*\n\n` +
        `Estado: ${settings.welcome.enabled ? '✅ activa' : '❌ desactivada'}\n` +
        `Mensaje:\n${settings.welcome.text}\n\n` +
        `Opciones: .welcome on | off | set texto | reset`,
    );
  },
};
