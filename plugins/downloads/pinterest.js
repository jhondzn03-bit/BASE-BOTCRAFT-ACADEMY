import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';
import { fetchBuffer, formatBytes } from '../../src/core/utils.js';
import { downloadPinterest } from '../../src/services/downloads.js';

export default {
  name: 'pinterest',
  aliases: ['pin', 'pinterestdl'],
  category: 'downloads',
  desc: 'Busca imágenes o descarga un Pin',
  usage: '.pinterest búsqueda | .pinterest enlace',
  async run(ctx) {
    const input = ctx.text.trim();
    if (!input) throw new UserError('Escribe una búsqueda o un enlace de Pinterest.');
    await ctx.reply('📥 Procesando Pinterest...');
    const data = await downloadPinterest(input);
    if (data.type === 'video') {
      const buffer = await fetchBuffer(data.url, { timeoutMs: config.commands.downloadTimeoutMs });
      await ctx.sendVideo(buffer, `🎬 Pinterest\n📦 ${formatBytes(buffer.length)}\n⚡ BOTCRAFT BASE`);
      return;
    }
    const images = data.images || (data.url ? [data.url] : []);
    for (const [index, image] of images.entries()) {
      const buffer = await fetchBuffer(image, { timeoutMs: 60000 });
      await ctx.sendImage(
        buffer,
        index === 0 ? `🖼️ *${data.title || 'Pinterest'}*\n⚡ BOTCRAFT BASE` : '',
      );
    }
  },
};
