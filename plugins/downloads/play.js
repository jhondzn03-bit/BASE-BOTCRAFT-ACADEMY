import { UserError } from '../../src/core/errors.js';
import { formatDuration } from '../../src/core/utils.js';
import { searchYoutube } from '../../src/services/downloads.js';

export default {
  name: 'play',
  aliases: ['musica', 'audio'],
  category: 'downloads',
  desc: 'Busca y descarga audio de YouTube',
  usage: '.play nombre o enlace',
  async run(ctx) {
    const query = ctx.text.trim();
    if (!query) throw new UserError('Escribe el nombre de la canción o un enlace de YouTube.');
    await ctx.reply('🔎 Buscando y preparando el audio...');
    const result = await searchYoutube(query, { audio: true });
    await ctx.sendAudio(result.buffer, { mimetype: 'audio/mpeg' });
    await ctx.reply(
      `🎵 *${result.title}*\n` +
        `👤 ${result.author || 'Desconocido'}\n` +
        `⏱️ ${result.duration ? formatDuration(result.duration * 1000) : 'N/D'}\n` +
        `📦 ${result.sizeLabel}\n` +
        `⚡ BOTCRAFT BASE`,
    );
  },
};
