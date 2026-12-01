import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'link',
  aliases: ['linkgrupo', 'invite'],
  category: 'admin',
  desc: 'Obtiene el enlace de invitación del grupo',
  usage: '.link',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    const code = await ctx.sock.groupInviteCode(ctx.jid);
    if (!code) throw new Error('WhatsApp no devolvió un enlace de invitación.');
    await ctx.reply(`🔗 *ENLACE DEL GRUPO*\n\nhttps://chat.whatsapp.com/${code}`);
  },
};
