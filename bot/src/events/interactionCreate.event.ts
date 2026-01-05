import { Client, Interaction, GuildMemberRoleManager, Role } from 'discord.js';
import { backendAPI } from '../services/backendAPI.service';
import { AuthorInfo, ExecuteCommandPayload } from '../types/backend.type';
import { replyUI } from '../utils/discordUI.util';
import { checkPermissions } from '../middlewares/permissions.middleware';
import { checkCooldown } from '../middlewares/cooldown.middleware';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';

export const registerInteractionCreate = (client: Client) => {
  client.on('interactionCreate', async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const commandName: string = interaction.commandName;

    const lang = (interaction.options.getString('lang') ?? 'en') as BotLang;

    const args: string[] = interaction.options.data.map(opt => opt.value?.toString() ?? '');

    const userDiscordId: string = interaction.user.id;
    const discordTag: string = interaction.user.discriminator === '0'
    ? interaction.user.username // pas de tag, juste le username
    : `${interaction.user.username}#${interaction.user.discriminator}`;

    console.log("user", interaction.user);
    
    console.log(`Received interaction for command: ${commandName} from user: ${discordTag} (${userDiscordId}) with args: ${args.join(', ')} and lang: ${lang}`);
    await backendAPI.findOrCreateUser(userDiscordId, discordTag);
    
    const roles: AuthorInfo['roles'] =
      interaction.member &&
      'roles' in interaction.member &&
      interaction.member.roles instanceof GuildMemberRoleManager
        ? Array.from(interaction.member.roles.cache.values()).map((role: Role) => ({
            id: role.id,
            name: role.name,
            color: role.color,
            hexColor: role.hexColor,
            managed: role.managed,
          }))
        : [];

    const authorInfo: AuthorInfo = {
      id: interaction.user.id,
      username: interaction.user.username,
      discriminator: interaction.user.discriminator,
      tag: discordTag,
      bot: interaction.user.bot,
      avatarUrl: interaction.user.displayAvatarURL(),
      roles,
    };

    const dto: ExecuteCommandPayload = {
      name: commandName,
      args,
      userId: interaction.user.id,
      guildId: interaction.guild?.id,
      authorInfo,
      lang, 
    };

    const perm = checkPermissions(dto, { strict: true }, lang);
    if (!perm.allowed) {
      return replyUI(
        interaction,
        { message: perm.message!, type: 'error' },
        dto.name,
        dto.authorInfo.tag,
        dto.authorInfo.avatarUrl
      );
    }

    if (!checkCooldown(dto, interaction, Number(process.env.COOLDOWN_SECONDS), lang)) return;

    try {
      const res = await backendAPI.executeCommand(dto);
      if (res?.message) {
        return replyUI(
          interaction,
          res,
          dto.name,
          dto.authorInfo.tag,
          dto.authorInfo.avatarUrl
        );
      }
    } catch (err) {
      console.error(err);
      return replyUI(
        interaction,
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