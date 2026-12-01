import { UserError } from '../../src/core/errors.js';
import { hasFfmpeg, isAnimated, webpToMp4 } from '../../src/services/sticker.js';

export default {
  name: 'tomp4',
  aliases: ['tovideo'],
  category: 'stickers',
  desc: 'Convierte un sticker animado o GIF en MP4',
  usage: '.tomp4 (responde a un sticker/gif)',
  async run(ctx) {
    const media = ctx.getMedia();
    if (!media) throw new UserError('Responde a un sticker o GIF.');
    if (!(await hasFfmpeg())) throw new UserError('Falta ffmpeg. Instálalo con: pkg install ffmpeg');
    const { buffer, type } = await ctx.downloadMedia();
    if (type === 'video' || type === 'gif') {
      await ctx.sendVideo(buffer, '🎬 Video creado por BOTCRAFT BASE');
      return;
    }
    if (type !== 'sticker') throw new UserError('Responde a un sticker o GIF.');
    const animated = await isAnimated(buffer);
    const mp4 = await webpToMp4(buffer, { animated });
    await ctx.sendVideo(mp4, `🎬 ${animated ? 'Sticker animado' : 'Sticker'} convertido a MP4`);
  },
};
