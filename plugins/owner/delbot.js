import { UserError } from '../../src/core/errors.js';
import { getSubbot, stopSubbot } from '../../src/subbots/manager.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'delbot',
  aliases: ['stopsubbot'],
  category: 'owner',
  desc: 'Detiene un subbot (y borra su sesión solo si lo pides)',
  usage: '.delbot 50312345678 [delete]',
  mainOnly: true,
  async run(ctx) {
    const number = cleanNumber(ctx.args[0] || '');
    if (!number) throw new UserError('Indica el número del subbot. Ejemplo: .delbot 50312345678');
    const record = await getSubbot(number);
    if (!record) throw new UserError('Ese subbot no existe en la base de datos.');
    if (!ctx.isOwner && cleanNumber(record.creator) !== ctx.senderNumber) {
      throw new UserError('Solo el creador del subbot o el OWNER pueden detenerlo.');
    }
    const deleteSession = ctx.args.some((arg) => ['delete', '--delete', 'borrar'].includes(arg.toLowerCase()));
    await stopSubbot(number, { removeRecord: true, deleteSession });
    await ctx.reply(
      `🛑 Subbot *${number}* detenido${deleteSession ? ' y sesión eliminada explícitamente' : ''}.\n` +
        `🔒 ${deleteSession ? 'La sesión se borró porque lo pediste.' : 'La sesión se conserva para no perder la vinculación.'}`,
    );
  },
};
