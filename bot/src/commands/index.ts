import { Client, Message } from 'discord.js';
import { config } from '../config';

export interface MessageCommand {
  name: string;
  description: string;
  execute(message: Message, args: string[]): Promise<void>;
}

const commands: MessageCommand[] = [
  {
    name: 'ping',
    description: 'Replies with Pong!',
    execute: async (message) => {
      await message.reply('Pong!');
    },
  },
  // Add more commands here
];

const commandMap = new Map(commands.map((command) => [command.name, command]));

export const registerCommands = (client: Client) => {
  client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const prefix = config.COMMAND_PREFIX;
    if (!message.content.startsWith(prefix)) return;

    const withoutPrefix = message.content.slice(prefix.length).trim();
    if (!withoutPrefix) return;

    const [name, ...args] = withoutPrefix.split(/\s+/);
    const command = commandMap.get(name.toLowerCase());
    if (!command) return;

    await command.execute(message, args);
  });
};