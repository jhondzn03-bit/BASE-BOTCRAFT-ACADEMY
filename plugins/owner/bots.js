import { listSubbots, isSubbotActive } from '../../src/subbots/manager.js';

export default {
  name: 'bots',
  aliases: ['subbots', 'listbots'],
  category: 'owner',
  desc: 'Lista tus subbots y su estado',
  usage: '.bots',
  mainOnly: true,
  async run(ctx) {
    const bots = await listSubbots(ctx.isOwner ? null : ctx.senderNumber);
    if (!bots.length) {
      await ctx.reply('⚡ No tienes subbots registrados.\nCrea uno con *.serbot número* en privado.');
      return;
    }
    const lines = bots.map((bot, index) => {
      const active = isSubbotActive(bot.id) ? '🟢 activo' : '⚪ detenido';
      return (
        `${index + 1}. *${bot.number}*\n` +
        `   Nivel: ${String(bot.tier).toUpperCase()} · ${active}\n` +
        `   Estado: ${bot.status || 'sin estado'} ${bot.linked ? '· vinculado' : '· sin vincular'}`
      );
    });
    await ctx.reply(`🤖 *SUBBOTS*\n\n${lines.join('\n\n')}`);
  },
};
