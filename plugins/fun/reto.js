import { randomReto } from '../../src/services/fun.js';

export default {
  name: 'reto',
  aliases: ['dare'],
  category: 'fun',
  desc: 'Lanza un reto para el grupo',
  usage: '.reto',
  async run(ctx) {
    await ctx.reply(`🔥 *RETO*\n\n${randomReto()}`);
  },
};
