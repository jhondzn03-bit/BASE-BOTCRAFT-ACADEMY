import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';
import { addStickerMetadata } from '../../src/services/sticker.js';

export default {
  name: 'take',
  aliases: ['steal', 'robar'],
  category: 'stickers',
  desc: 'Cambia el nombre y autor de un sticker',
  usage: '.take Pack | Autor',
  async run(ctx) {
    const media = ctx.getMedia();
    if (media?.type !== 'sticker') throw new UserError('Responde a un sticker para cambiar sus créditos.');
    const { buffer } = await ctx.downloadMedia();
    const [pack, author] = ctx.text.split('|').map((part) => part.trim());
    const packName = (pack || ctx.settings.botName || config.botName).slice(0, 40);
    const authorName = (author || config.developer).slice(0, 40);
    const withMeta = await addStickerMetadata(buffer, packName, authorName);
    await ctx.sock.sendMessage(
      ctx.jid,
      { sticker: withMeta, mimetype: 'image/webp' },
      { quoted: ctx.msg },
    );
  },
};
