import { UserError } from '../../src/core/errors.js';
import { pick } from '../../src/core/utils.js';
import { PPT_EMOJI, pptResult } from '../../src/services/fun.js';

const OPTIONS = ['piedra', 'papel', 'tijera'];

export default {
  name: 'ppt',
  aliases: ['piedrapapeltijera', 'rps'],
  category: 'fun',
  desc: 'Juega piedra, papel o tijera contra el bot',
  usage: '.ppt piedra|papel|tijera',
  async run(ctx) {
    const user = (ctx.args[0] || '').toLowerCase();
    if (!OPTIONS.includes(user)) {
      throw new UserError('Elige: .ppt piedra, .ppt papel o .ppt tijera');
    }
    const bot = pick(OPTIONS);
    const result = pptResult(user, bot);
    const header = `🎮 *PIEDRA, PAPEL O TIJERA*\n\nTú: ${PPT_EMOJI[user]} ${user}\nBot: ${PPT_EMOJI[bot]} ${bot}\n\n`;
    if (result === 'draw') {
      await ctx.react('🤝');
      await ctx.reply(`${header}🤝 ¡Empate!`);
    } else if (result === 'win') {
      await ctx.react('🏆');
      await ctx.reply(`${header}🎉 ¡Ganaste!`);
    } else {
      await ctx.react('😭');
      await ctx.reply(`${header}💥 ¡Perdiste!`);
    }
  },
};
