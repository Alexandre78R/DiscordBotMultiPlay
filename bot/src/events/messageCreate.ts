import { Client, Message } from 'discord.js';
import { backendAPI } from '../services/backendAPI';
import { ExecuteCommandPayload } from '../types/backend.type';
export const registerMessageHandler = (client: Client) => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    const [name, ...args] = message.content
      .slice(prefix.length)
      .trim()
      .split(/\s+/);

    try {
      const res = await backendAPI.executeCommand({
        name,
        args,
        userId: message.author.id,
        guildId: message.guild?.id,
      });

      if (res?.reply) {
        await message.reply(res.reply);
      }
    } catch (err) {
      console.error(err);
      await message.reply('Erreur backend.');
    }
  });
};