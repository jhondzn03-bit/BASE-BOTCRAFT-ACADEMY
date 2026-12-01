import { UserError } from '../../src/core/errors.js';
import { createTextSticker } from '../../src/services/sticker.js';

export default {
  name: 'brat',
  aliases: ['bratsticker'],
  category: 'stickers',
  desc: 'Crea un sticker estilo brat',
  usage: '.brat tu texto',
  async run(ctx) {
    const text = ctx.text.trim();
    if (!text) throw new UserError('Escribe el texto para el sticker brat.');
    const webp = await createTextSticker(text.slice(0, 120), { brat: true });
    await ctx.sendSticker(webp);
  },
};
