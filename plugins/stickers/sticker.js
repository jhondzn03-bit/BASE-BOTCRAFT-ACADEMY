import { UserError } from '../../src/core/errors.js';
import {
  imageToWebp,
  videoToWebp,
  hasFfmpeg,
} from '../../src/services/sticker.js';

export default {
  name: 'sticker',
  aliases: ['s', 'f', 'fig', 'stiker'],
  category: 'stickers',
  desc: 'Convierte imagen, video o GIF en sticker',
  usage: '.sticker (responde a una imagen/video/gif)',
  async run(ctx) {
    const media = ctx.getMedia();
    if (!media) throw new UserError('Responde a una imagen, video o GIF para crear el sticker.');
    const { buffer, type } = await ctx.downloadMedia();
    let webp;
    if (type === 'sticker') {
      await ctx.sendSticker(buffer);
      return;
    }
    if (type === 'image') {
      webp = await imageToWebp(buffer);
    } else if (type === 'video' || type === 'gif') {
      if (!(await hasFfmpeg())) {
        throw new UserError('Falta ffmpeg. Instálalo con: pkg install ffmpeg');
      }
      webp = await videoToWebp(buffer, 'mp4');
    } else {
      throw new UserError('Formato no compatible. Usa una imagen, video o GIF.');
    }
    await ctx.sendSticker(webp);
  },
};
