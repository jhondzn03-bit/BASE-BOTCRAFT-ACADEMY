import { UserError } from '../../src/core/errors.js';
import { getContextInfo } from '../../src/core/message.js';
import { ensureBotAdmin, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'delete',
  aliases: ['del', 'borrar'],
  category: 'admin',
  desc: 'Borra el mensaje al que respondes',
  usage: '.delete (responde al mensaje)',
  groupOnly: true,
  adminOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    await ensureBotAdmin(ctx);
    const info = getContextInfo(ctx.msg.message);
    if (!info.stanzaId) throw new UserError('Responde al mensaje que quieres borrar.');
    await ctx.sock.sendMessage(ctx.jid, {
      delete: {
        remoteJid: ctx.jid,
        fromMe: false,
        id: info.stanzaId,
        participant: info.participant,
      },
    });
    await ctx.react('🗑️');
  },
};
