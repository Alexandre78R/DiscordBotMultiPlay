import { Message } from 'discord.js';
import { MessageCommand } from '../types/commands';

export const pingCommand: MessageCommand = {
  name: 'ping',
  description: 'Replies with Pong!',
  execute: async (message: Message, args: string[]) => {
    await message.reply('Pong!');
  },
};