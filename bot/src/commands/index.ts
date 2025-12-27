import { CommandInteraction, Client } from 'discord.js';

export interface Command {
  name: string;
  description: string;
  execute(interaction: CommandInteraction): Promise<void>;
}

const commands: Command[] = [
  {
    name: 'ping',
    description: 'Replies with Pong!',
    execute: async (interaction) => {
      await interaction.reply('Pong!');
    },
  },
  // Add more commands here
];

export default commands;