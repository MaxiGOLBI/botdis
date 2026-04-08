require('dotenv').config();
const { Client, GatewayIntentBits, PermissionsBitField, Collection, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');

// 📋 Cargar configuración
const config = require('./config.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

// Pasar config al cliente para acceso global
client.config = config;

// 📂 Cargar comandos automáticamente
client.commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  client.commands.set(command.name, command);
}

// 🔧 Configuración
const PREFIX = config.prefix;
const insultos = config.insultos;

// 📊 Control de spam
const usuariosSpam = new Map();

// 🎉 Bienvenida a nuevos miembros
client.on('guildMemberAdd', async member => {
  try {
    const channel = member.guild.channels.cache.get(config.canalesEspeciales.bienvenida);
    
    if (!channel) {
      console.log(`⚠️ Canal de bienvenida no encontrado. Busca el ID y agrégalo a config.json`);
      return;
    }

    const welcomeMessage = await channel.send(
      `🎉 Bienvenido/a ${member} a la comunidad de AGL!\nLee las reglas en #reglas y cuando hayas terminado, reacciona a este mensaje ✅ para disfrutar del servidor.`
    );

    // Añadimos la reacción automáticamente para que el usuario la vea
    await welcomeMessage.react('✅');
    console.log(`✅ Mensaje de bienvenida enviado a ${member.user.tag}`);
  } catch (error) {
    console.error(`❌ Error en el mensaje de bienvenida:`, error.message);
  }
});

// 📝 Listener para cuando alguien reacciona
client.on('messageReactionAdd', async (reaction, user) => {
  try {
    if (reaction.partial) await reaction.fetch();
    if (user.bot) return;

    if (reaction.emoji.name === '✅') {
      const guild = reaction.message.guild;
      let member = guild.members.cache.get(user.id);
      
      // Si no está en caché, hacer fetch
      if (!member) {
        member = await guild.members.fetch(user.id);
      }

      const role = guild.roles.cache.find(r => r.name === 'Miembro');
      if (!role) {
        console.error(`❌ Rol "Miembro" no encontrado en el servidor`);
        return;
      }

      await member.roles.add(role);
      console.log(`✅ Rol "Miembro" asignado a ${user.tag}`);
    }
  } catch (error) {
    console.error(`❌ Error al asignar rol:`, error);
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  
  // 🔒 Solo responder en el canal #consultas
  const canalConsultas = message.guild?.channels.cache.get(config.canalesEspeciales.consultas);
  if (!canalConsultas || message.channelId !== canalConsultas.id) return;
  
  const contenido = message.content.toLowerCase();

  // 🔹 Moderación: insultos
  if (insultos.some(p => contenido.includes(p))) {
    await message.delete();
    await message.member.timeout(60_000, "Lenguaje inapropiado"); // mute 1 min
    return message.channel.send(`${message.author}, tu mensaje fue eliminado por insultos.`);
  }

  // 🔹 Moderación: spam por frecuencia
  const ahora = Date.now();
  if (!usuariosSpam.has(message.author.id)) {
    usuariosSpam.set(message.author.id, []);
  }
  const historial = usuariosSpam.get(message.author.id);
  historial.push(ahora);

  const spamWindow = config.moderacion.spamWindow; // últimos N ms
  const spamLimit = config.moderacion.spamLimit;
  const recientes = historial.filter(t => ahora - t < spamWindow);
  usuariosSpam.set(message.author.id, recientes);

  if (recientes.length > spamLimit) {
    await message.member.timeout(config.moderacion.muteTimeMs, "Spam detectado");
    return message.channel.send(`${message.author}, fuiste muteado por spam.`);
  }

  // 🎮 Sistema de comandos con prefijo
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();

  if (!client.commands.has(commandName)) return; // Si no existe el comando, ignora

  const command = client.commands.get(commandName);

  try {
    await command.execute(message, args, client);
  } catch (error) {
    console.error(`Error ejecutando comando ${commandName}:`, error);
    message.reply('❌ Hubo un error al ejecutar el comando.');
  }
});

// ✅ Evento de ready
client.on('ready', () => {
  console.log(`✅ Bot conectado como: ${client.user.tag}`);
  console.log(`📂 Comandos cargados: ${client.commands.size}`);
  client.user.setActivity(`!help | ${config.serverName}`, { type: 'WATCHING' });
});

client.login(process.env.DISCORD_TOKEN); 