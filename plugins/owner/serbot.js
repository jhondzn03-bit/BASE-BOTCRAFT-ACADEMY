import { UserError } from '../../src/core/errors.js';
import { createSubbot } from '../../src/subbots/manager.js';
import { cleanNumber } from '../../src/core/utils.js';

export default {
  name: 'serbot',
  aliases: ['subbot', 'createsubbot'],
  category: 'owner',
  desc: 'Crea un subbot normal o premium por pairing code',
  usage: '.serbot 50312345678 (solo por privado)',
  mainOnly: true,
  async run(ctx) {
    if (ctx.isGroup) {
      throw new UserError('Por seguridad, usa este comando en el privado del bot.');
    }
    const number = cleanNumber(ctx.args[0] || '');
    if (!number) throw new UserError('Escribe el número del subbot. Ejemplo: .serbot 50312345678');
    await ctx.reply('⏳ Generando sesión de subbot y solicitando código...');
    const result = await createSubbot({
      number,
      creator: ctx.senderNumber,
      notifyJid: ctx.jid,
    });
    if (result.code) {
      await ctx.reply(
        `✅ *SUBBOT INICIADO*\n\n` +
          `Número: ${number}\n` +
          `Nivel: ${result.tier.toUpperCase()}\n` +
          `Código enviado arriba (8 dígitos).\n\n` +
          `WhatsApp > Dispositivos vinculados > Vincular con número de teléfono.\n` +
          `El código caduca en pocos minutos.`,
      );
    } else {
      await ctx.reply(
        `⌛ La sesión del subbot *${number}* se está preparando.\n` +
          `Si el código no llega en 1 minuto, vuelve a ejecutar el comando.`,
      );
    }
  },
};
