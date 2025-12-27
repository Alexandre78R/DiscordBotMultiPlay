import { Client, GatewayIntentBits } from 'discord.js';
import 'dotenv/config';

const client = new Client({
  intents: [
    // Gives access to basic server (guild) information
    // Required for almost everything (connecting, channels, servers, etc.)
    GatewayIntentBits.Guilds,

    // Allows the bot to receive message events inside servers
    // (messageCreate, messageDelete, messageUpdate...)
    GatewayIntentBits.GuildMessages,

    // Allows the bot to read the actual text content of messages (message.content)
    // ⚠️ PRIVILEGED intent → must be enabled in the Discord Developer Portal
    GatewayIntentBits.MessageContent,

    // Gives access to server members (join/leave/roles/nicknames)
    // Required for guildMemberAdd, guildMemberRemove, etc.
    // ⚠️ PRIVILEGED intent
    GatewayIntentBits.GuildMembers,

    // Allows the bot to detect message reactions (emojis 👍 ❤️ etc.)
    // messageReactionAdd / messageReactionRemove
    GatewayIntentBits.GuildMessageReactions,

    // Allows the bot to detect when someone is typing in a server channel
    // (typingStart event)
    // Rarely needed for most bots
    GatewayIntentBits.GuildMessageTyping,

    // Allows the bot to receive direct messages (DMs)
    // messageCreate in private conversations
    GatewayIntentBits.DirectMessages,

    // Allows reaction events inside DMs
    GatewayIntentBits.DirectMessageReactions,

    // Allows typing detection inside DMs
    GatewayIntentBits.DirectMessageTyping,
  ],
});

client.on('ready', () => {
  console.log(`Logged in as ${client.user?.tag}!`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;
  console.log("Received message: ", message.content);
  console.log("Message author: ", message.author.tag);
  console.log("Message channel: ", message.channel.id);
  console.log("Message guild: ", message.guild?.id);
  console.log("Message mentions: ", message.mentions.users.map(u => u.tag).join(", "));
  if (message.content === '!ping') {
    message.reply('Pong!');
  }
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN environment variable is not set!');
  process.exit(1);
}

client.login(token);
