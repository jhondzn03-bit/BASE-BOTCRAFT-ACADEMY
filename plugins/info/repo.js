import { config } from '../../config.js';
import { UserError } from '../../src/core/errors.js';

export default {
  name: 'repo',
  aliases: ['github', 'repositorio'],
  category: 'info',
  desc: 'Muestra el repositorio del proyecto',
  usage: '.repo',
  async run(ctx) {
    if (!config.repoUrl) {
      throw new UserError(
        'El owner aún no configuró REPO_URL en .env.\n' +
          'Añade la URL de tu repositorio de GitHub y reinicia el bot.',
      );
    }
    await ctx.reply(`📦 *REPOSITORIO OFICIAL*\n\n${config.repoUrl}\n\n🎓 ${config.developer}`);
  },
};
