import { UserError } from '../../src/core/errors.js';
import { randInt } from '../../src/core/utils.js';
import { DICE_FACES } from '../../src/services/fun.js';
import { createDiceSticker } from '../../src/services/sticker.js';

export default {
  name: 'dado',
  aliases: ['dice', 'dados'],
  category: 'fun',
  desc: 'Lanza un dado; puedes apostar un número del 1 al 6',
  usage: '.dado [1-6]',
  async run(ctx) {
    const guess = ctx.args[0] ? Number.parseInt(ctx.args[0], 10) : null;
    if (guess !== null && (!Number.isInteger(guess) || guess < 1 || guess > 6)) {
      throw new UserError('Adivina un número del 1 al 6. Ejemplo: .dado 4');
    }
    const result = randInt(1, 6);
    await ctx.sendSticker(await createDiceSticker(result));
    const face = DICE_FACES[result - 1];
    if (guess === null) {
      await ctx.reply(`🎲 *DADO* ${face}\n\nSalió el *${result}*.`);
      return;
    }
    if (guess === result) {
      await ctx.react('🏆');
      await ctx.reply(`🎉 ¡GANASTE!\n\nApostaste al *${guess}* y salió el *${result}* ${face}`);
    } else {
      await ctx.react('😭');
      await ctx.reply(`💥 ¡Perdiste!\n\nApostaste al *${guess}* y salió el *${result}* ${face}`);
    }
  },
};
