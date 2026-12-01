import { randomFrase } from '../../src/services/fun.js';

export default {
  name: 'frase',
  aliases: ['quote', 'frases'],
  category: 'fun',
  desc: 'Comparte una frase motivadora',
  usage: '.frase',
  async run(ctx) {
    await ctx.reply(`💙 *FRASE DE BOTCRAFT ACADEMY*\n\n“${randomFrase()}”`);
  },
};
