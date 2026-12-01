import { randomVerdad } from '../../src/services/fun.js';

export default {
  name: 'verdad',
  aliases: ['truth'],
  category: 'fun',
  desc: 'Lanza una pregunta de verdad',
  usage: '.verdad',
  async run(ctx) {
    await ctx.reply(`💬 *VERDAD*\n\n${randomVerdad()}`);
  },
};
