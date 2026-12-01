import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';
import { extractUrl, fetchBuffer, formatBytes } from '../../src/core/utils.js';
import { downloadInstagram } from '../../src/services/downloads.js';

export default {
  name: 'instagram',
  aliases: ['ig', 'reel'],
  category: 'downloads',
  desc: 'Descarga publicaciones o reels públicos de Instagram',
  usage: '.instagram enlace',
  async run(ctx) {
    const url = extractUrl(ctx.text);
    if (!url) throw new UserError('Envía un enlace público de Instagram.');
    await ctx.reply('📥 Procesando Instagram...');
    const data = await downloadInstagram(url);
    const buffer = await fetchBuffer(data.url, {
      timeoutMs: config.commands.downloadTimeoutMs,
      headers: { referer: 'https://www.instagram.com/' },
    });
    if (data.type === 'video') {
      await ctx.sendVideo(buffer, `🎬 ${data.title || 'Instagram'}\n📦 ${formatBytes(buffer.length)}\n⚡ BOTCRAFT BASE`);
    } else {
      await ctx.sendImage(buffer, `🖼️ ${data.title || 'Instagram'}\n⚡ BOTCRAFT BASE`);
    }
  },
};
