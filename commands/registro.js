module.exports = {
  name: 'registro',
  description: 'Muestra información sobre cómo registrarse',
  execute(message) {
    const respuesta = message.client.config.respuestas.registro;
    message.reply(respuesta);
  }
};
