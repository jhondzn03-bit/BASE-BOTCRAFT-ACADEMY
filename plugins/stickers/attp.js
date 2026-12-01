import { UserError } from '../../src/core/errors.js';
import { createAnimatedTextSticker } from '../../src/services/sticker.js';

export default {
  name: 'attp',
  aliases: ['textsticker', 'stickertexto'],
  category: 'stickers',
  desc: 'Crea un sticker animado con tu texto',
  usage: '.attp tu texto',
  async run(ctx) {
    const text = ctx.text.trim();
    if (!text) throw new UserError('Escribe el texto para el sticker.');
    const webp = await createAnimatedTextSticker(text.slice(0, 120));
    await ctx.sendSticker(webp);
  },
};
