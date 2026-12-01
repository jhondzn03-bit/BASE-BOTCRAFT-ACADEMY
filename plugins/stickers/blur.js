import { UserError } from '../../src/core/errors.js';
import { blurImage } from '../../src/services/sticker.js';

export default {
  name: 'blur',
  aliases: ['difuminar'],
  category: 'stickers',
  desc: 'Aplica desenfoque a una imagen',
  usage: '.blur [intensidad 1-30] (responde a una imagen)',
  async run(ctx) {
    const media = ctx.getMedia();
    if (media?.type !== 'image') throw new UserError('Responde a una imagen para aplicar blur.');
    const sigma = Math.min(30, Math.max(1, Number.parseInt(ctx.args[0] || '12', 10) || 12));
    const { buffer } = await ctx.downloadMedia();
    const blurred = await blurImage(buffer, sigma);
    await ctx.sendImage(blurred, `🌫️ Imagen difuminada (intensidad ${sigma}) · BOTCRAFT BASE`);
  },
};
