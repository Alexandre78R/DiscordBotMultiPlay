import { Client, GatewayIntentBits } from 'discord.js';
import { config } from './config';
import { handleCommands } from './commands';
import { handleEvents } from './events';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessageTyping,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.DirectMessageTyping,
  ],
});

client.on('ready', () => {
  console.log(`Logged in as ${client.user?.tag}!`);
  handleEvents(client);
});

client.on('messageCreate', handleCommands);

const token = config.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN environment variable is not set!');
  process.exit(1);
}

client.login(token);