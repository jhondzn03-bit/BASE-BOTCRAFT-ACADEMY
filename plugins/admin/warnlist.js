import { config } from '../../config.js';
import { listWarns } from '../../src/services/groups.js';

export default {
  name: 'warnlist',
  aliases: ['warns', 'advertencias'],
  category: 'admin',
  desc: 'Lista las advertencias del grupo',
  usage: '.warnlist',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    const warns = await listWarns(ctx.jid);
    const entries = Object.entries(warns).filter(([, list]) => list?.length);
    if (!entries.length) {
      await ctx.reply('✅ El grupo no tiene advertencias activas.');
      return;
    }
    const mentions = entries.map(([number]) => `${number}@s.whatsapp.net`);
    const lines = entries.map(([number, list], index) => {
      const reasons = list.map((warn) => `   ↳ ${warn.reason}`).join('\n');
      return `${index + 1}. @${number} (${list.length}/${config.warnLimit})\n${reasons}`;
    });
    await ctx.reply(`⚠️ *ADVERTENCIAS DEL GRUPO*\n\n${lines.join('\n\n')}`, { mentions });
  },
};
