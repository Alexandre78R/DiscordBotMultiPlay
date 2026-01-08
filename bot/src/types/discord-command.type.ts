import { ApplicationCommandOptionData } from 'discord.js';

export interface DiscordSlashCommand {
  name: string;
  description: string;
  options?: readonly ApplicationCommandOptionData[];
}