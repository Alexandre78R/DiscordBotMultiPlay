import { ApplicationCommandOptionType, RESTPostAPIApplicationCommandsJSONBody } from "discord.js";

export const commandOptionsMap: Record<string, RESTPostAPIApplicationCommandsJSONBody['options']> = {
  offense: [
    { name: 'offense1', description: 'Offense monster 1', type: ApplicationCommandOptionType.String, required: true },
    { name: 'offense2', description: 'Offense monster 2', type: ApplicationCommandOptionType.String, required: true },
    { name: 'offense3', description: 'Offense monster 3', type: ApplicationCommandOptionType.String, required: true },
    { name: 'sep1', description: 'Separator - required', type: ApplicationCommandOptionType.String, required: true, choices: [{ name: '-', value: '-' }] },
    { name: 'defense1', description: 'Defense monster 1', type: ApplicationCommandOptionType.String, required: true },
    { name: 'defense2', description: 'Defense monster 2', type: ApplicationCommandOptionType.String, required: true },
    { name: 'defense3', description: 'Defense monster 3', type: ApplicationCommandOptionType.String, required: true },
    { name: 'sep2', description: 'Separator - required', type: ApplicationCommandOptionType.String, required: true, choices: [{ name: '-', value: '-' }] },
    { name: 'result', description: 'Battle result: W/L', type: ApplicationCommandOptionType.String, required: true },
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],

  findteam: [
    { name: 'side', description: 'Offense or Defense', type: ApplicationCommandOptionType.String, required: true, choices: [
      { name: 'Offense', value: 'off' },
      { name: 'Defense', value: 'def' },
    ]},
    { name: 'sep1', description: 'Separator - required', type: ApplicationCommandOptionType.String, required: true, choices: [{ name: '-', value: '-' }] },
    { name: 'monster1', description: 'Monster 1', type: ApplicationCommandOptionType.String, required: true },
    { name: 'monster2', description: 'Monster 2', type: ApplicationCommandOptionType.String, required: false },
    { name: 'monster3', description: 'Monster 3', type: ApplicationCommandOptionType.String, required: false },
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],

  mystats: [
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],

  userstats: [
    { name: 'tag', description: 'Discord Username', type: ApplicationCommandOptionType.String, required: false },
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],

  mycontrib: [
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],

    usercontrib: [
    { name: 'tag', description: 'Discord Username', type: ApplicationCommandOptionType.String, required: false },
    { name: 'lang', description: 'Language / Langue', type: ApplicationCommandOptionType.String, required: false, choices: [
      { name: 'English', value: 'en' },
      { name: 'Français', value: 'fr' },
    ]},
  ],
};