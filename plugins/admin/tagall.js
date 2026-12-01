import { groupMetadata, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'tagall',
  aliases: ['todos', 'mencionartodos'],
  category: 'admin',
  desc: 'Menciona a todos los integrantes',
  usage: '.tagall [mensaje]',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const metadata = await groupMetadata(ctx);
    const mentions = metadata.participants.map((p) => p.id).filter(Boolean);
    const message = ctx.text.trim() || '⚡ Atención a todos';
    const list = metadata.participants
      .map((p, index) => `${index + 1}. @${String(p.id).split('@')[0].split(':')[0]}`)
      .join('\n');
    await ctx.reply(
      `📢 *TAGALL*\n\n${message}\n\n${list}`,
      { mentions },
    );
  },
};
