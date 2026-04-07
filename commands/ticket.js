const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'ticket',
  description: 'Redirija al canal #tickets',
  async execute(message) {
    const guild = message.guild;
    
    // Buscar el canal #tickets
    const ticketsChannel = guild.channels.cache.find(c => c.name === 'tickets' && c.isTextBased());
    
    if (!ticketsChannel) {
      return message.reply('❌ El canal #tickets no existe. Contacta a un administrador.');
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('🎟️ Tickets')
      .setDescription(`Ve al canal ${ticketsChannel} para tus solicitudes y consultas.`)
      .setFooter({ text: 'AGL - Arg Gaming League' });

    await message.reply({ embeds: [embed] });
  }
};
