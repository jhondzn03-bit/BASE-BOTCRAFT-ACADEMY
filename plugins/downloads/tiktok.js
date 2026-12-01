import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';
import { extractUrl, fetchBuffer, formatBytes } from '../../src/core/utils.js';
import { downloadTikTok } from '../../src/services/downloads.js';

export default {
  name: 'tiktok',
  aliases: ['tt', 'tik'],
  category: 'downloads',
  desc: 'Descarga video o fotos de TikTok sin marca de agua',
  usage: '.tiktok enlace',
  async run(ctx) {
    const url = extractUrl(ctx.text) || (ctx.text.startsWith('http') ? ctx.text : '');
    if (!url) throw new UserError('Envía un enlace de TikTok. Ejemplo: .tiktok https://vm.tiktok.com/...');
    await ctx.reply('📥 Procesando TikTok...');
    const data = await downloadTikTok(url);
    if (data.type === 'images') {
      for (const [index, image] of data.images.entries()) {
        const buffer = await fetchBuffer(image, { timeoutMs: 60000 });
        await ctx.sendImage(
          buffer,
          index === 0 ? `🖼️ *${data.title}*\n👤 ${data.author || 'TikTok'}\n⚡ BOTCRAFT BASE` : '',
        );
      }
      return;
    }
    const buffer = await fetchBuffer(data.video, {
      timeoutMs: config.commands.downloadTimeoutMs,
      headers: { referer: 'https://www.tiktok.com/' },
    });
    await ctx.sendVideo(
      buffer,
      `🎬 *${data.title}*\n👤 ${data.author || 'TikTok'}\n📦 ${formatBytes(buffer.length)}`,
    );
  },
};
