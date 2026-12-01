import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';
import { extractUrl, fetchBuffer, formatBytes } from '../../src/core/utils.js';
import { downloadFacebook } from '../../src/services/downloads.js';

export default {
  name: 'facebook',
  aliases: ['fb', 'fbdl'],
  category: 'downloads',
  desc: 'Descarga videos públicos de Facebook',
  usage: '.facebook enlace',
  async run(ctx) {
    const url = extractUrl(ctx.text);
    if (!url) throw new UserError('Envía un enlace público de Facebook.');
    await ctx.reply('📥 Procesando Facebook...');
    const data = await downloadFacebook(url);
    const buffer = await fetchBuffer(data.url, {
      timeoutMs: config.commands.downloadTimeoutMs,
      headers: { referer: 'https://www.facebook.com/' },
    });
    await ctx.sendVideo(
      buffer,
      `🎬 ${data.title || 'Facebook'}\n📦 ${formatBytes(buffer.length)}\n⚡ BOTCRAFT BASE`,
    );
  },
};
