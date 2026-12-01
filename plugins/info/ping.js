import { messageLatency, uptime } from '../../src/core/time.js';

export default {
  name: 'ping',
  aliases: ['p'],
  category: 'info',
  desc: 'Mide la latencia del bot',
  usage: '.ping',
  async run(ctx) {
    const latency = messageLatency(ctx.msg);
    await ctx.reply(
      `🏓 *PONG*\n\n` +
        `⚡ Latencia: ${latency} ms\n` +
        `🔋 Activo: ${uptime()}\n` +
        `🧠 Node: ${process.version}`,
    );
  },
};
