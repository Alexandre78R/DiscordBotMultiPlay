import { ApplicationCommandOptionType } from 'discord.js';

export const buildLangOption = () => ({
  name: 'lang',
  description: 'Language / Langue',
  type: ApplicationCommandOptionType.String,
  required: false,
  choices: [
    { name: 'English', value: 'en' },
    { name: 'Français', value: 'fr' },
  ],
} as const);