import { ApplicationCommandOptionType } from 'discord.js';

export const offenseOptions = [
  {
    name: 'offense',
    description: 'Offense team (3 monsters separated by spaces)',
    type: ApplicationCommandOptionType.String,
    required: true,
  },
  {
    name: 'defense',
    description: 'Defense team (3 monsters separated by spaces)',
    type: ApplicationCommandOptionType.String,
    required: true,
  },
  {
    name: 'result',
    description: 'Battle result (win or loss)',
    type: ApplicationCommandOptionType.Boolean,
    required: true,
  },
] as const;