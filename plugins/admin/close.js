import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';
import { invalidateGroup } from '../../src/services/groups.js';

export default {
  name: 'close',
  aliases: ['cerrar'],
  category: 'admin',
  desc: 'Cierra el grupo (solo admins escriben)',
  usage: '.close',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    await ctx.sock.groupSettingUpdate(ctx.jid, 'announcement');
    invalidateGroup(ctx.jid);
    await ctx.reply('🔒 Grupo cerrado. Solo administradores pueden escribir.');
  },
};
