module.exports = {
  name: 'horarios',
  description: 'Muestra los horarios del torneo',
  execute(message) {
    const respuesta = message.client.config.respuestas.horarios;
    message.reply(respuesta);
  }
};
