import { config } from '../../config.js';
import { registry, CATEGORIES } from '../../src/core/registry.js';
import { currentDate, currentTime, uptime } from '../../src/core/time.js';
import { getBannerImage } from '../../src/services/sticker.js';

const MAX_DESCRIPTION = 43;
const REPO_URL = 'https://github.com/jhondzn03-bit/BASE-BOTCRAFT-ACADEMY';

function shorten(value, max = MAX_DESCRIPTION) {
  const text = String(value || '').trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function identity(ctx) {
  const raw = ctx.sender || '';
  const lid = ctx.senderLid || (raw.endsWith('@lid') ? raw : '');
  const jid =
    ctx.senderPhoneJid ||
    (raw && !raw.endsWith('@lid') && raw !== 'status@broadcast' ? raw : '') ||
    (ctx.senderNumber ? `${ctx.senderNumber}@s.whatsapp.net` : '');
  return {
    lid,
    jid: jid || 'N/D',
  };
}

export default {
  name: 'menu',
  aliases: ['help', 'comandos', 'ayuda'],
  category: 'info',
  desc: 'Muestra el menú profesional por categorías',
  usage: '.menu',
  async run(ctx) {
    const { settings, access } = ctx;
    const user = identity(ctx);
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
        const description = command.desc ? ` — ${shorten(command.desc)}` : '';
        return `  ▸ ${settings.prefix}${command.name}${suffix}${description}`;
      });

      blocks.push(`✦ ─── ${meta.emoji} *${meta.title}* ─── ✦\n${rows.join('\n')}`);
    }

    const userLines = [user.lid ? `🪪 LID: ${user.lid}` : '', `🆔 JID: ${user.jid}`]
      .filter(Boolean)
      .join('\n');

    const text =
      `╭━━━━━〔 ${settings.emoji} 〕━━━━━╮\n` +
      `   🎓 *${settings.botName}*\n` +
      `   📜 *MENÚ DE COMANDOS*\n` +
      `╰━━━━━〔 ${config.developer} 〕━━━━━╯\n\n` +
      `👤 *USUARIO*\n` +
      `${userLines}\n` +
      `🎖️ ${access.level} · ⚡ *${settings.prefix}* · 📅 ${currentDate()}\n` +
      `⏰ ${currentTime()} · 🔋 ${uptime()}\n\n` +
      `${blocks.join('\n\n')}\n\n` +
      `✦ ───────── ⚡ ───────── ✦\n` +
      `   *${registry.list().length}* comandos · ${config.developer}`;

    const banner = await getBannerImage(settings);
    const contextInfo = {
      externalAdReply: {
        title: `${settings.emoji} ${settings.botName}`,
        body: `${config.developer} · ${registry.list().length} comandos`,
        mediaType: 1,
        previewType: 'PHOTO',
        renderLargerThumbnail: true,
        showAdAttribution: false,
        sourceUrl: REPO_URL,
        ...(banner.buffer ? { thumbnail: banner.buffer } : { thumbnailUrl: banner.url }),
      },
    };

    try {
      await ctx.send({ text, contextInfo }, { quoted: ctx.msg });
    } catch (error) {
      ctx.logger?.warn?.({ err: error }, 'No se pudo enviar el banner del menú');
      await ctx.send({ text }, { quoted: ctx.msg });
    }
  },
};
