require('dotenv').config();
const { Client, GatewayIntentBits, PermissionsBitField, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');

// 📋 Cargar configuración
const config = require('./config.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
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

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  
  // 🔒 Solo responder en el canal #consultas
  if (message.channel.name !== 'consultas') return;
  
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