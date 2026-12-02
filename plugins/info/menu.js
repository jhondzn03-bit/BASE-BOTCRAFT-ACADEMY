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
    const mention = `${ctx.senderNumber}@s.whatsapp.net`;
    const banner = await getBannerImage(settings);

    await ctx.sendImage(
      banner.buffer || banner.url,
      `${settings.emoji} *${settings.botName}*\n` +
        `🎓 ${config.developer}\n\n` +
        `👤 @${ctx.senderNumber} · 🎖️ *${access.level}*\n` +
        `⚡ Prefijo: *${settings.prefix}*\n` +
        `📅 ${currentDate()} · ⏰ ${currentTime()}\n` +
        `🔋 Activo: ${uptime()}\n\n` +
        `${settings.menuText}`,
      { mentions: [mention] },
    );

    const blocks = [];
    for (const [category, commands] of registry.byCategory()) {
      if (category === 'owner' && !access.isOwner) continue;
      if (category === 'mod' && !(access.isOwner || access.isMod)) continue;

      const meta = CATEGORIES[category] || { title: category.toUpperCase(), emoji: '📁' };
      const rows = commands.map((command) => {
        const badges = [
          command.ownerOnly ? '👑' : '',
          command.modOnly ? '🔧' : '',
          command.adminOnly ? '🛡️' : '',
          command.premiumOnly ? '💎' : '',
          command.groupOnly ? '👥' : '',
        ].filter(Boolean);
        const suffix = badges.length ? ` ${badges.join('')}` : '';
        const description = command.desc ? ` — ${command.desc}` : '';
        return `  ▸ ${settings.prefix}${command.name}${suffix}${description}`;
      });

      blocks.push(
        `✦ ─── ${meta.emoji} *${meta.title}* ─── ✦\n` +
          rows.join('\n'),
      );
    }

    const text =
      `╭━━━━━〔 ${settings.emoji} 〕━━━━━╮\n` +
      `   📜 *MENÚ DE COMANDOS*\n` +
      `╰━━━━━〔 ${config.developer} 〕━━━━━╯\n\n` +
      `${blocks.join('\n\n')}\n\n` +
      `✦ ───────── ⚡ ───────── ✦\n` +
      `   *${registry.list().length}* comandos · ${config.developer}`;

    await ctx.send({ text, mentions: [mention] }, { quoted: ctx.msg });
  },
};
