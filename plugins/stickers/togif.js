import { UserError } from '../../src/core/errors.js';
import { hasFfmpeg, isAnimated, webpToMp4 } from '../../src/services/sticker.js';

export default {
  name: 'togif',
  aliases: ['togifaud', 'togifvideo'],
  category: 'stickers',
  desc: 'Convierte un sticker animado en GIF reproducible',
  usage: '.togif (responde a un sticker)',
  async run(ctx) {
    const media = ctx.getMedia();
    if (!media) throw new UserError('Responde a un sticker animado o video.');
    if (!(await hasFfmpeg())) throw new UserError('Falta ffmpeg. Instálalo con: pkg install ffmpeg');
    const { buffer, type } = await ctx.downloadMedia();
    if (type === 'video' || type === 'gif') {
      await ctx.sendVideo(buffer, '🎞️ GIF creado por BOTCRAFT BASE', { gifPlayback: true });
      return;
    }
    if (type !== 'sticker') throw new UserError('Responde a un sticker animado.');
    const animated = await isAnimated(buffer);
    const mp4 = await webpToMp4(buffer, { animated, seconds: 10 });
    await ctx.sendVideo(mp4, '🎞️ GIF creado por BOTCRAFT BASE', { gifPlayback: true });
  },
};
