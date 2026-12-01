import { UserError } from '../../src/core/errors.js';
import { pick } from '../../src/core/utils.js';
import { createCoinSticker } from '../../src/services/sticker.js';

const normalize = (value = '') => {
  const text = value.toLowerCase();
  if (['cara', 'c', 'aguila', 'águila', 'sol'].includes(text)) return 'cara';
  if (['sello', 's', 'cruz', 'escudo'].includes(text)) return 'sello';
  return null;
};

export default {
  name: 'moneda',
  aliases: ['coin', 'coinflip'],
  category: 'fun',
  desc: 'Lanza una moneda; puedes apostar cara o sello',
  usage: '.moneda [cara|sello]',
  async run(ctx) {
    const guess = ctx.args[0] ? normalize(ctx.args[0]) : null;
    if (ctx.args[0] && !guess) throw new UserError('Apostar solo acepta *cara* o *sello*.');
    const result = pick(['cara', 'sello']);
    await ctx.sendSticker(await createCoinSticker(result));
    if (!guess) {
      await ctx.reply(`🪙 *MONEDA*\n\nSalió: *${result.toUpperCase()}*`);
      return;
    }
    if (guess === result) {
      await ctx.react('🏆');
      await ctx.reply(`🎉 ¡GANASTE!\n\nApostaste a *${guess}* y salió *${result}*.`);
    } else {
      await ctx.react('😭');
      await ctx.reply(`💥 ¡Perdiste!\n\nApostaste a *${guess}* y salió *${result}*.`);
    }
  },
};
