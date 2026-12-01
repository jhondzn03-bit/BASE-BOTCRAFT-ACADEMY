import { UserError } from '../../src/core/errors.js';
import { formatDuration } from '../../src/core/utils.js';
import { searchYoutube } from '../../src/services/downloads.js';

export default {
  name: 'video',
  aliases: ['ytvideo', 'mp4'],
  category: 'downloads',
  desc: 'Busca y descarga video de YouTube',
  usage: '.video nombre o enlace',
  async run(ctx) {
    const query = ctx.text.trim();
    if (!query) throw new UserError('Escribe el nombre del video o un enlace de YouTube.');
    await ctx.reply('🔎 Buscando y descargando el video...');
    const result = await searchYoutube(query, { audio: false });
    await ctx.sendVideo(result.buffer, `🎬 ${result.title}\n👤 ${result.author || 'Desconocido'}\n📦 ${result.sizeLabel}`);
    await ctx.reply(
      `✅ *VIDEO LISTO*\n\n` +
        `🎬 ${result.title}\n` +
        `⏱️ ${result.duration ? formatDuration(result.duration * 1000) : 'N/D'}\n` +
        `📦 ${result.sizeLabel}\n⚡ BOTCRAFT BASE`,
    );
  },
};
