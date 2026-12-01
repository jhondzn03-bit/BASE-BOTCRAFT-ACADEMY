import { randomChiste } from '../../src/services/fun.js';

export default {
  name: 'chiste',
  aliases: ['joke', 'chistes'],
  category: 'fun',
  desc: 'Cuenta un chiste aleatorio',
  usage: '.chiste',
  async run(ctx) {
    await ctx.reply(`😂 *CHISTE DE BOTCRAFT*\n\n${randomChiste()}`);
  },
};
