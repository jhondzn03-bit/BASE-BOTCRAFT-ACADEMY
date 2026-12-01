import { UserError } from '../../src/core/errors.js';
import { updateSettings } from '../../src/core/settings.js';
import { config } from '../../config.js';

export default {
  name: 'setmenu',
  category: 'mod',
  desc: 'Personaliza el texto de bienvenida del menú',
  usage: '.setmenu Texto personalizado | .setmenu reset',
  modOnly: true,
  async run(ctx) {
    const value = ctx.text.trim();
    if (!value) throw new UserError('Escribe el texto del menú o usa .setmenu reset.');
    const menuText = /^reset$/i.test(value) ? config.menuText : value.slice(0, 400);
    await updateSettings(ctx.bot.id, { menuText });
    await ctx.reply(`🧾 Texto del menú actualizado:\n\n${menuText}`);
  },
};
