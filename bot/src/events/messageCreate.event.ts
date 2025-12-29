import { Client, Message } from 'discord.js';
import { backendAPI } from '../services/backendAPI.service';
import { AuthorInfo, ExecuteCommandPayload } from '../types/backend.type';
import { replyUI } from '../utils/discordUI.util';
import { checkPermissions } from '../middlewares/permissions.middleware';
import { checkCooldown } from '../middlewares/cooldown.middleware';

export const registerMessageHandler: (client: Client) => void = (client: Client) => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    const [name, ...args] = message.content.slice(prefix.length).trim().split(/\s+/);

    // Build AuthorInfo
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

    const dto: ExecuteCommandPayload = {
      name,
      args,
      userId: message.author.id,
      guildId: message.guild?.id,
      authorInfo,
    };

    // Middleware permissions
    const perm = checkPermissions(dto);
    if (!perm.allowed) {
      return replyUI(message, { message: perm.message!, type: 'error' }, dto.name, dto.authorInfo.tag, dto.authorInfo.avatarUrl);
    }

    if (!checkCooldown(dto, message, Number(process.env.COOLDOWN_SECONDS))) return; 

    // Execute command via backend
    try {
      const res = await backendAPI.executeCommand(dto);
      if (res?.message) {
        return replyUI(message, res, dto.name, dto.authorInfo.tag, dto.authorInfo.avatarUrl);
      }
    } catch (err) {
      console.error(err);
      replyUI(message, { message: 'Erreur backend.', type: 'error' }, dto.name, dto.authorInfo.tag, dto.authorInfo.avatarUrl);
    }
  });
};