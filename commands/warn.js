module.exports = {
  name: 'warn',
  description: 'Emite una advertencia a un usuario',
  async execute(message, args) {
    if (!message.member.permissions.has('MODERATE_MEMBERS')) {
      return message.reply('❌ No tienes permisos para usar este comando.');
    }

    const usuario = message.mentions.members.first();
    const razon = args.slice(1).join(' ') || 'No especificada';

    if (!usuario) {
      return message.reply('❌ Debes mencionar a un usuario.');
    }

    message.reply(`⚠️ ${usuario.user.tag} ha recibido una advertencia por: ${razon}`);
  }
};
