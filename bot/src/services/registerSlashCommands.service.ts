import {
  REST,
  Routes,
  RESTPostAPIApplicationCommandsJSONBody,
  ApplicationCommandOptionType,
} from 'discord.js';
import { commandsAPI } from './commands.service';
import { Command } from '../types/commands.type';
import { commandOptionsMap } from './commands.options';

export const registerSlashCommands = async () => {
  const commands: Command[] = await commandsAPI.getCommands();

  const discordCommands: RESTPostAPIApplicationCommandsJSONBody[] = commands.map(cmd => ({
    name: cmd.name,
    description: cmd.description,
    options: commandOptionsMap[cmd.name] || [
      { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
        { name: 'English', value: 'en' },
        { name: 'Français', value: 'fr' },
      ]},
    ],
  }));

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);

  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID!),
    { body: discordCommands },
  );

  console.log('✅ Slash commands registered with enforced separators');
};