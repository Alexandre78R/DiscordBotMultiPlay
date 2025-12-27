import { Message } from 'discord.js';
import { MessageCommand } from '../types/messageCommand.type';

export const pingCommand: MessageCommand = {
  name: 'ping',
  description: 'Replies with Pong!',
  execute: async (message: Message, args: string[]) => {
    await message.reply('Pong!');
  },
};