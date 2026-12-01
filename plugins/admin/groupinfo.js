import { config } from '../../config.js';
import { groupMetadata, requireGroup } from '../../src/services/admin.js';

export default {
  name: 'groupinfo',
  aliases: ['infogrupo'],
  category: 'admin',
  desc: 'Muestra información completa del grupo',
  usage: '.groupinfo',
  groupOnly: true,
  async run(ctx) {
    requireGroup(ctx);
    const m = await groupMetadata(ctx);
    const admins = m.participants.filter((p) => p.admin);
    const created = m.creation
      ? new Date(m.creation * 1000).toLocaleDateString('es-ES', { timeZone: config.timezone })
      : 'Desconocido';
    const owner = m.owner ? `@${String(m.owner).split('@')[0]}` : 'Desconocido';
    await ctx.reply(
      `📊 *INFORMACIÓN DEL GRUPO*\n\n` +
        `📌 Nombre: *${m.subject || 'Sin nombre'}*\n` +
        `🆔 ID: ${m.id}\n` +
        `👑 Creador: ${owner}\n` +
        `📅 Creado: ${created}\n` +
        `👥 Integrantes: ${m.participants.length}\n` +
        `🛡️ Administradores: ${admins.length}\n` +
        `✍️ Escritura: ${m.announce ? 'Solo admins 🔒' : 'Todos 🔓'}\n` +
        `✏️ Edición: ${m.restrict ? 'Solo admins' : 'Todos'}\n\n` +
        `📝 Descripción:\n${m.desc || 'Sin descripción'}`,
      { mentions: m.owner ? [m.owner] : [] },
    );
  },
};
