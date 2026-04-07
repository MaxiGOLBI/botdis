module.exports = {
  name: 'premios',
  description: 'Muestra información sobre los premios',
  execute(message) {
    const respuesta = message.client.config.respuestas.premios;
    message.reply(respuesta);
  }
};
