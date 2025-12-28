import { Client, GatewayIntentBits } from 'discord.js';
import { config } from './config';
import { registerEvents } from './events';
import { registerMessageHandler } from './events/messageCreate.event';
import { registerSlashCommands } from './services/registerSlashCommands.service';
import { registerInteractionCreate } from './events/interactionCreate.event';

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

registerEvents(client);
registerMessageHandler(client);
registerInteractionCreate(client);
registerSlashCommands().catch(console.error);


const token: string = config.DISCORD_TOKEN;
if (!token) {
  console.error('DISCORD_TOKEN environment variable is not set!');
  process.exit(1);
}

client.login(token);
