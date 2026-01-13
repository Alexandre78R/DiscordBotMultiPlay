import { Client, Message } from 'discord.js';
import { usersAPI, commandsAPI } from '../services';
import { AuthorInfo, ExecuteCommandPayload } from '../types/commands.type';
import { replyUI } from '../utils/discordUI.util';
import { sendPaginatedEmbedMessage } from '../utils/pagination.util';
import { checkPermissions } from '../middlewares/permissions.middleware';
import { checkCooldown } from '../middlewares/cooldown.middleware';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';
import { getPaginatedHandler } from '../utils/paginatedCommands.util';
import { checkCommandActive } from '../middlewares/checkCommandActive';
import { sendPaginatedUI } from '../utils/sendPaginatedUI.util';

export const registerMessageHandler = (client: Client): void => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    const [name, ...rawArgs] = message.content
      .slice(prefix.length)
      .trim()
      .split(/\s+/);

    // Détecter la langue
    const possibleLang: BotLang = rawArgs[0] as BotLang;
    const lang: BotLang = possibleLang === 'fr' || possibleLang === 'en' ? possibleLang : 'en';
    const args: string[] = lang === rawArgs[0] ? rawArgs.slice(1) : rawArgs;

    const userDiscordId: string = message.author.id;
    const discordTag: string =
      message.author.discriminator === '0'
        ? message.author.username
        : `${message.author.username}#${message.author.discriminator}`;

    await usersAPI.findOrCreateUser(userDiscordId, discordTag);

    const authorInfo: AuthorInfo = {
      id: message.author.id,
      username: message.author.username,
      discriminator: message.author.discriminator,
      tag: discordTag,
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
      lang,
    };

    // Maintenance
    const maintenance: { allowed: boolean; message?: string } = await checkCommandActive(dto, lang);
    if (!maintenance.allowed) {
      return replyUI(
        message,
        { message: maintenance.message!, type: 'error' },
        lang,
        name,
        discordTag,
        authorInfo.avatarUrl
      );
    }
    
    // Permissions
    const perm: { allowed: boolean; message?: string } = checkPermissions(dto, { strict: true }, lang);
    if (!perm.allowed) {
      return replyUI(message, { message: perm.message!, type: 'error' }, lang, name, discordTag, authorInfo.avatarUrl);
    }

    // Cooldown
    if (!checkCooldown(dto, message, Number(process.env.COOLDOWN_SECONDS), lang)) return;

    try {
      const handler = getPaginatedHandler(dto.name, dto, lang);
      if (handler) {
        const res = await commandsAPI.executeCommand(dto);
        return sendPaginatedUI(
          message,
          res,
          handler.fetchPage,
          handler.renderLine,
          lang,
          dto.name,
          discordTag,
          authorInfo.avatarUrl
        );
      }

      const res = await commandsAPI.executeCommand(dto);
      if (res?.message) {
        return replyUI(message, res, lang, name, discordTag, authorInfo.avatarUrl);
      }
    } catch (err) {
      console.error(err);
      return replyUI(
        message,
        { message: tBot(lang, 'BACKEND_DOWN'), type: 'error' },
        lang,
        name,
        discordTag,
        authorInfo.avatarUrl
      );
    }
  });
};