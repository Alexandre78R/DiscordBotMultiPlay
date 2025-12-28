import { REST, Routes, RESTPostAPIApplicationCommandsJSONBody } from 'discord.js';
import { backendAPI } from './backendAPI.service';
import { Command } from '../types/backend.type';

export const registerSlashCommands = async () => {
  const commands: Command[] = await backendAPI.getCommands();

  const discordCommands: RESTPostAPIApplicationCommandsJSONBody[] = commands.map(cmd => ({
    name: cmd.name,
    description: cmd.description,
  }));

  // console.log('discordCommands:', discordCommands);

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID!),
    { body: discordCommands }
  );

  console.log('Slash commands registered for client:', process.env.CLIENT_ID);
  console.log('Slash commands registered for guild:', process.env.GUILD_ID);
};