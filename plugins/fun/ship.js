import { UserError } from '../../src/core/errors.js';
import { shipLine, shipPercent } from '../../src/services/fun.js';

export default {
  name: 'ship',
  aliases: ['amor', 'pareja'],
  category: 'fun',
  desc: 'Calcula la compatibilidad entre dos personas',
  usage: '.ship @persona1 @persona2 | .ship nombre1 nombre2',
  async run(ctx) {
    const targets = ctx.targets();
    let a;
    let b;
    if (targets.length >= 2) {
      a = targets[0].number;
      b = targets[1].number;
    } else if (targets.length === 1) {
      a = ctx.senderNumber;
      b = targets[0].number;
    } else if (ctx.args.length >= 2) {
      a = ctx.args[0];
      b = ctx.args[1];
    } else {
      throw new UserError('Menciona a dos personas o escribe dos nombres. Ejemplo: .ship Ana Luis');
    }
    const percent = shipPercent(a, b);
    const filled = Math.round(percent / 10);
    const bar = `${'█'.repeat(filled)}${'░'.repeat(10 - filled)}`;
    const line = shipLine(percent);
    await ctx.react(percent >= 75 ? '💞' : percent <= 25 ? '💔' : '💙');
    await ctx.reply(
      `💙 *SHIP DE BOTCRAFT*\n\n` +
        `👤 ${a}\n💘 ${b}\n\n` +
        `📊 Compatibilidad: *${percent}%*\n${bar}\n\n` +
        `${line}`,
    );
  },
};
