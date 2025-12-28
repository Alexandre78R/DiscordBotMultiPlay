import { Client, Message } from 'discord.js';
import { backendAPI } from '../services/backendAPI';
import { AuthorInfo, ExecuteCommandResponse } from '../types/backend.type';

export const registerMessageHandler = (client: Client) => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;
    console.log("Received message:", message.content);

    const [name, ...args] = message.content
      .slice(prefix.length)
      .trim()
      .split(/\s+/);

    try {
      const authorInfo: AuthorInfo = {
        id: message.author.id,
        username: message.author.username,
        discriminator: message.author.discriminator,
        tag: message.author.tag,
        bot: message.author.bot,
        avatarUrl: message.author.displayAvatarURL(),
        roles: message.guild
            ? message.member?.roles.cache.map(r => ({
                id: r.id,
                name: r.name,
                color: r.color,
                hexColor: r.hexColor,
                managed: r.managed,
            })) ?? []
            : [],
      };

      const res: ExecuteCommandResponse = await backendAPI.executeCommand({
        name,
        args,
        userId: message.author.id,
        guildId: message.guild?.id,
        authorInfo,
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