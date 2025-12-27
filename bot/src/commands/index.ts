import { Client } from 'discord.js';
import { MessageCommand } from '../types/messageCommand.type';
import fs from 'fs';
import path from 'path';

export const registerCommands = (client: Client) => {
  const commandsPath = path.join(__dirname);
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts') && file !== 'types.ts' && file !== 'index.ts');

  const commandMap = new Map<string, MessageCommand>();

  for (const file of commandFiles) {
    const commandModule = require(path.join(commandsPath, file));
    // On suppose que chaque fichier exporte soit "pingCommand", "xxxCommand", etc.
    const command: MessageCommand = Object.values(commandModule)[0] as MessageCommand;
    commandMap.set(command.name.toLowerCase(), command);
  }

  client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    const prefix: string = process.env.COMMAND_PREFIX ?? '!';
    if (!message.content.startsWith(prefix)) return;

    const withoutPrefix: string = message.content.slice(prefix.length).trim();
    if (!withoutPrefix) return;

    const [name, ...args] = withoutPrefix.split(/\s+/);
    const command: MessageCommand | undefined = commandMap.get(name.toLowerCase());
    if (!command) return;

    try {
      await command.execute(message, args);
    } catch (error) {
      console.error(`Error executing command ${name}:`, error);
      await message.reply('There was an error executing that command.');
    }
  });
};