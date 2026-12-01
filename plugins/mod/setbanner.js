import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';
import { saveCustomBanner } from '../../src/services/sticker.js';
import { isUrl } from '../../src/core/utils.js';

export default {
  name: 'setbanner',
  category: 'mod',
  desc: 'Cambia el banner del menú (imagen, URL o reset)',
  usage: '.setbanner (responde a una imagen) | .setbanner URL | .setbanner reset',
  modOnly: true,
  async run(ctx) {
    const value = ctx.text.trim();
    if (/^(reset|default|off)$/i.test(value)) {
      await updateSettings(ctx.bot.id, { banner: 'default' });
      await ctx.reply('🖼️ Banner restaurado al predeterminado de BOTCRAFT ACADEMY.');
      return;
    }
    if (isUrl(value)) {
      await updateSettings(ctx.bot.id, { banner: value });
      await ctx.reply('🖼️ Banner actualizado con la URL indicada.');
      return;
    }
    const media = ctx.getMedia();
    if (media?.type === 'image') {
      const { buffer, content } = await ctx.downloadMedia();
      const extension = (content.mimetype || 'image/jpeg').split('/')[1] || 'jpg';
      const filePath = await saveCustomBanner(buffer, extension);
      await updateSettings(ctx.bot.id, { banner: filePath });
      await ctx.reply('🖼️ Banner guardado. Se mantendrá después de reiniciar.');
      return;
    }
    throw new UserError('Responde a una imagen, envía una URL o escribe .setbanner reset.');
  },
};
