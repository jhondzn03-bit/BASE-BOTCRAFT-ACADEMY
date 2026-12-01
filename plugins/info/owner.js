import { config } from '../../config.js';

export default {
  name: 'owner',
  aliases: ['creador', 'contacto'],
  category: 'info',
  desc: 'Muestra el contacto del owner',
  usage: '.owner',
  async run(ctx) {
    const name = ctx.settings.ownerName || config.ownerName;
    const vcard =
      'BEGIN:VCARD\n' +
      'VERSION:3.0\n' +
      `FN:${name}\n` +
      `ORG:${config.developer}\n` +
      `TEL;type=CELL;type=VOICE;waid=${config.ownerNumber}:+${config.ownerNumber}\n` +
      'END:VCARD';
    await ctx.sock.sendMessage(ctx.jid, {
      contacts: {
        displayName: name,
        contacts: [{ vcard }],
      },
    });
    await ctx.reply(
      `👑 *OWNER DE BOTCRAFT BASE*\n\n` +
        `Nombre: ${name}\n` +
        `Número: wa.me/${config.ownerNumber}\n` +
        `Academia: ${config.developer}`,
    );
  },
};
