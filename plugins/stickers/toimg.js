import { UserError } from '../../src/core/errors.js';
import { webpToImage } from '../../src/services/sticker.js';

export default {
  name: 'toimg',
  aliases: ['toimage', 'imagen'],
  category: 'stickers',
  desc: 'Convierte un sticker en imagen PNG/JPG',
  usage: '.toimg (responde a un sticker)',
  async run(ctx) {
    const media = ctx.getMedia();
    if (media?.type !== 'sticker') throw new UserError('Responde a un sticker para convertirlo en imagen.');
    const { buffer } = await ctx.downloadMedia();
    const format = /jpg|jpeg/i.test(ctx.args[0] || '') ? 'jpg' : 'png';
    const image = await webpToImage(buffer, format);
    await ctx.sendImage(image, `🖼️ Sticker convertido a ${format.toUpperCase()} por BOTCRAFT BASE`);
  },
};
