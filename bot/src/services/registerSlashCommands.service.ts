import {
  REST,
  Routes,
  RESTPostAPIApplicationCommandsJSONBody,
  ApplicationCommandOptionType,
} from 'discord.js';
import { commandsAPI } from './commands.service';
import { Command } from '../types/commands.type';

export const registerSlashCommands = async () => {
  const commands: Command[] = await commandsAPI.getCommands();

  const discordCommands: RESTPostAPIApplicationCommandsJSONBody[] = commands.map((cmd) => {
    if (cmd.name === 'offense') {
      return {
        name: cmd.name,
        description: cmd.description,
        options: [
          // === Required options first ===
          { name: 'offense1', description: 'Offense monster 1', type: ApplicationCommandOptionType.String, required: true },
          { name: 'offense2', description: 'Offense monster 2', type: ApplicationCommandOptionType.String, required: true },
          { name: 'offense3', description: 'Offense monster 3', type: ApplicationCommandOptionType.String, required: true },

          // Separator 1
          {
            name: 'sep1',
            description: 'Separator - required',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [{ name: '-', value: '-' }],
          },

          { name: 'defense1', description: 'Defense monster 1', type: ApplicationCommandOptionType.String, required: true },
          { name: 'defense2', description: 'Defense monster 2', type: ApplicationCommandOptionType.String, required: true },
          { name: 'defense3', description: 'Defense monster 3', type: ApplicationCommandOptionType.String, required: true },

          // Separator 2
          {
            name: 'sep2',
            description: 'Separator - required',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [{ name: '-', value: '-' }],
          },

          { name: 'result', description: 'Battle result: W/L', type: ApplicationCommandOptionType.String, required: true },

          // === Optional options last ===
          {
            name: 'lang',
            description: 'Language / Langue',
            type: ApplicationCommandOptionType.String,
            required: false,
            choices: [
              { name: 'English', value: 'en' },
              { name: 'Français', value: 'fr' },
            ],
          },
        ],
      };
    }

    // === Other commands ===
    return {
      name: cmd.name,
      description: cmd.description,
      options: [
        {
          name: 'lang',
          description: 'Language / Langue',
          type: ApplicationCommandOptionType.String,
          required: false,
          choices: [
            { name: 'English', value: 'en' },
            { name: 'Français', value: 'fr' },
          ],
        },
      ],
    };
  });

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);

  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID!),
    { body: discordCommands },
  );

  console.log('✅ Slash commands registered with enforced separators');
};