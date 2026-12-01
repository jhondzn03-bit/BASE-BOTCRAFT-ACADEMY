import { config } from '../../config.js';
import { registry, CATEGORIES } from '../../src/core/registry.js';
import { currentDate, currentTime, uptime } from '../../src/core/time.js';
import { getBannerImage } from '../../src/services/sticker.js';

export default {
  name: 'menu',
  aliases: ['help', 'comandos', 'ayuda'],
  category: 'info',
  desc: 'Muestra el menú profesional por categorías',
  usage: '.menu',
  async run(ctx) {
    const { settings, access } = ctx;
    const banner = await getBannerImage(settings);
    const header =
      `${settings.emoji} *${settings.botName}*\n` +
      `🎓 ${config.developer}\n\n` +
      `👤 Usuario: @${ctx.senderNumber}\n` +
      `🎖️ Nivel: *${access.level}*\n` +
      `⚡ Prefijo: *${settings.prefix}*\n` +
      `📅 ${currentDate()} · ⏰ ${currentTime()}\n` +
      `🔋 Activo: ${uptime()}\n\n` +
      `${settings.menuText}`;
    const image = banner.url ? { url: banner.url } : banner.buffer;
    await ctx.sock.sendMessage(
      ctx.jid,
      { image, caption: header, mentions: [`${ctx.senderNumber}@s.whatsapp.net`] },
      { quoted: ctx.msg },
    );

    const lines = [];
    for (const [category, commands] of registry.byCategory()) {
      if (category === 'owner' && !access.isOwner) continue;
      if (category === 'mod' && !(access.isOwner || access.isMod)) continue;
      const meta = CATEGORIES[category] || { title: category.toUpperCase(), emoji: '📁' };
      lines.push(`╭─「 ${meta.emoji} *${meta.title}* 」`);
      for (const command of commands) {
        const badges = [
          command.ownerOnly ? '👑' : '',
          command.modOnly ? '🔧' : '',
          command.adminOnly ? '🛡️' : '',
          command.premiumOnly ? '💎' : '',
          command.groupOnly ? '👥' : '',
        ].filter(Boolean);
        lines.push(
          `│ ${settings.prefix}${command.name}${badges.length ? ` ${badges.join('')}` : ''}` +
            `${command.desc ? ` — ${command.desc}` : ''}`,
        );
      }
      lines.push('╰────────────');
    }
    lines.push('');
    lines.push(`⚡ Total: ${registry.list().length} comandos`);
    lines.push(`🎓 ${config.developer} · Enseñar, crear y compartir.`);
    await ctx.reply(lines.join('\n'));
  },
};
