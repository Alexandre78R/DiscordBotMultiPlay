import { Client, Message, Role } from 'discord.js';
import { backendAPI } from '../services/backendAPI.service';
import { AuthorInfo } from '../types/backend.type';
import { replyUI } from '../utils/discordUI.util';

export const registerMessageHandler = (client: Client) => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    console.log('Received message:', message.content);

    const [name, ...args] = message.content
      .slice(prefix.length)
      .trim()
      .split(/\s+/);

    try {
      const roles: AuthorInfo['roles'] =
        message.guild && message.member
          ? message.member.roles.cache.map((role: Role) => ({
              id: role.id,
              name: role.name,
              color: role.color,
              hexColor: role.hexColor,
              managed: role.managed,
            }))
          : [];

      const authorInfo: AuthorInfo = {
        id: message.author.id,
        username: message.author.username,
        discriminator: message.author.discriminator,
        tag: message.author.tag,
        bot: message.author.bot,
        avatarUrl: message.author.displayAvatarURL(),
        roles,
      };

      const res = await backendAPI.executeCommand({
        name,
        args,
        userId: message.author.id,
        guildId: message.guild?.id,
        authorInfo,
      });

      await replyUI(message, res);

    } catch (err) {
      console.error(err);
      await replyUI(message, { message: 'Erreur backend.', type: 'error' });
    }
  });
};