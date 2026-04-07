module.exports = {
  name: 'help',
  description: 'Muestra todos los comandos disponibles',
  execute(message, args, client) {
    const comandos = Array.from(client.commands.values());
    
    let listaComandos = '**📚 Comandos disponibles:**\n\n';
    comandos.forEach(cmd => {
      listaComandos += `\`!${cmd.name}\` - ${cmd.description}\n`;
    });

    message.reply({ content: listaComandos });
  }
};
