import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';
import { invalidateGroup } from '../../src/services/groups.js';

export default {
  name: 'open',
  aliases: ['abrir'],
  category: 'admin',
  desc: 'Abre el grupo para que todos escriban',
  usage: '.open',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    await ctx.sock.groupSettingUpdate(ctx.jid, 'not_announcement');
    invalidateGroup(ctx.jid);
    await ctx.reply('🔓 Grupo abierto. Todos pueden enviar mensajes.');
  },
};
