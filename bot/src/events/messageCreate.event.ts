import { Client, Message } from 'discord.js';
import { backendAPI } from '../services/backendAPI.service';
import { AuthorInfo, ExecuteCommandPayload } from '../types/backend.type';
import { replyUI } from '../utils/discordUI.util';
import { checkPermissions } from '../middlewares/permissions.middleware';
import { checkCooldown } from '../middlewares/cooldown.middleware';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';

export const registerMessageHandler = (client: Client): void => {
  const prefix: string = process.env.COMMAND_PREFIX ?? '!';

  client.on('messageCreate', async (message: Message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith(prefix)) return;

    const [name, ...rawArgs] = message.content
      .slice(prefix.length)
      .trim()
      .split(/\s+/);

    // ✅ LANG = arg0
    const possibleLang = rawArgs[0] as BotLang;
    const lang: BotLang =
      possibleLang === 'fr' || possibleLang === 'en'
        ? possibleLang
        : 'en';

    // remove lang from args if valid
    const args = lang === rawArgs[0] ? rawArgs.slice(1) : rawArgs;

    const userDiscordId: string = message.author.id;
    const discordTag: string = message.author.discriminator === '0'
    ? message.author.username // pas de tag, juste le username
    : `${message.author.username}#${message.author.discriminator}`;
    
    await backendAPI.findOrCreateUser(userDiscordId, discordTag);

    // ✅ Build AuthorInfo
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
      lang, // ✅ IMPORTANT
    };

    // ✅ PERMISSIONS
    const perm = checkPermissions(dto, { strict: true }, lang);

    if (!perm.allowed) {
      return replyUI(
        message,
        { message: perm.message!, type: 'error' },
        dto.name,
        dto.authorInfo.tag,
        dto.authorInfo.avatarUrl
      );
    }

    // ✅ COOLDOWN
    if (!checkCooldown(dto, message, Number(process.env.COOLDOWN_SECONDS), lang)) {
      return;
    }

    // ✅ BACKEND CALL
    try {
      const res = await backendAPI.executeCommand(dto);

      if (res?.message) {
        return replyUI(
          message,
          res,
          dto.name,
          dto.authorInfo.tag,
          dto.authorInfo.avatarUrl
        );
      }
    } catch (err) {
      console.error(err);

      return replyUI(
        message,
        {
          message: tBot(lang, 'BACKEND_DOWN'),
          type: 'error',
        },
        dto.name,
        dto.authorInfo.tag,
        dto.authorInfo.avatarUrl
      );
    }
  });
};