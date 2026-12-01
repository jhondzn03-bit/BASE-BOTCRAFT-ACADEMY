import { groupMetadata, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'hidetag',
  aliases: ['tagoculto'],
  category: 'admin',
  desc: 'Menciona a todos sin mostrarlos',
  usage: '.hidetag [mensaje]',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const metadata = await groupMetadata(ctx);
    const mentions = metadata.participants.map((p) => p.id).filter(Boolean);
    const message = ctx.text.trim() || '⚡ Mensaje para todos';
    await ctx.sock.sendMessage(ctx.jid, {
      text: `${message}\n${'\u200b'.repeat(1)}`,
      mentions,
    });
  },
};
