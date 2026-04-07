module.exports = {
  name: 'ping',
  description: 'Verifica la latencia del bot',
  execute(message) {
    message.reply(`🏓 Pong! Latencia: ${message.client.ws.ping}ms`);
  }
};
