import { UserError } from '../../src/core/errors.js';
import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'setdesc',
  aliases: ['setdescripcion'],
  category: 'admin',
  desc: 'Cambia la descripción del grupo',
  usage: '.setdesc Nueva descripción',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    const value = ctx.text.trim();
    if (!value) throw new UserError('Escribe la nueva descripción del grupo.');
    await ctx.sock.groupUpdateDescription(ctx.jid, value);
    await ctx.reply(`📝 Descripción del grupo actualizada:\n\n${value}`);
  },
};
