import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'resetlink',
  aliases: ['revoke', 'nuevolink'],
  category: 'admin',
  desc: 'Revoca el enlace y genera uno nuevo',
  usage: '.resetlink',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    const code = await ctx.sock.groupRevokeInvite(ctx.jid);
    if (!code) throw new Error('WhatsApp no devolvió un enlace nuevo.');
    await ctx.reply(
      `♻️ *ENLACE RENOVADO*\n\nhttps://chat.whatsapp.com/${code}\n\nEl enlace anterior ya no funciona.`,
    );
  },
};
