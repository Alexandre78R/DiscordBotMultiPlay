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
    /*
    ========================================
    OFFENSE
    ========================================
    */
    if (cmd.name === 'offense') {
      return {
        name: cmd.name,
        description: cmd.description,
        options: [
          { name: 'offense1', description: 'Offense monster 1', type: ApplicationCommandOptionType.String, required: true },
          { name: 'offense2', description: 'Offense monster 2', type: ApplicationCommandOptionType.String, required: true },
          { name: 'offense3', description: 'Offense monster 3', type: ApplicationCommandOptionType.String, required: true },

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

          {
            name: 'sep2',
            description: 'Separator - required',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [{ name: '-', value: '-' }],
          },

          { name: 'result', description: 'Battle result: W/L', type: ApplicationCommandOptionType.String, required: true },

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

    /*
    ========================================
    FINDTEAM
    ========================================
    */
    if (cmd.name === 'findteam') {
      return {
        name: cmd.name,
        description: cmd.description,
        options: [
          {
            name: 'side',
            description: 'Offense or Defense',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [
              { name: 'Offense', value: 'off' },
              { name: 'Defense', value: 'def' },
            ],
          },

          {
            name: 'sep1',
            description: 'Separator - required',
            type: ApplicationCommandOptionType.String,
            required: true,
            choices: [{ name: '-', value: '-' }],
          },

          { name: 'monster1', description: 'Monster 1', type: ApplicationCommandOptionType.String, required: true },
          { name: 'monster2', description: 'Monster 2', type: ApplicationCommandOptionType.String, required: false },
          { name: 'monster3', description: 'Monster 3', type: ApplicationCommandOptionType.String, required: false },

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

    /*
    ========================================
    MYSTATS
    ========================================
    */
    if (cmd.name === 'mystats') {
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
    }

        /*
    ========================================
    userstats
    ========================================
    */
    if (cmd.name === 'userstats') {
      return {
        name: cmd.name,
        description: cmd.description,
        options: [
          { name: 'tag', description: 'Discord Username', type: ApplicationCommandOptionType.String, required: false },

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

        /*
    ========================================
    mycontrib
    ========================================
    */
    if (cmd.name === 'mycontrib') {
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
    }
    /*
    ========================================
    DEFAULT Language option for other commands
    ========================================
    */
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