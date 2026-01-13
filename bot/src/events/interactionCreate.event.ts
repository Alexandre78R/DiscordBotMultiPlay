import { Client, Interaction, GuildMemberRoleManager, Role } from 'discord.js';
import { usersAPI, commandsAPI } from '../services';
import { AuthorInfo, ExecuteCommandPayload } from '../types/commands.type';
import { replyUI } from '../utils/discordUI.util';
import { sendPaginatedEmbedInteraction } from '../utils/pagination.util';
import { checkPermissions } from '../middlewares/permissions.middleware';
import { checkCooldown } from '../middlewares/cooldown.middleware';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';
import { getPaginatedHandler } from '../utils/paginatedCommands.util';
import { checkCommandActive } from '../middlewares/checkCommandActive';
import { sendPaginatedUI } from '../utils/sendPaginatedUI.util';

export const registerInteractionCreate = (client: Client) => {
  client.on('interactionCreate', async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const commandName: string = interaction.commandName;
    const lang: BotLang = (interaction.options.getString('lang') ?? 'en') as BotLang;
    const args: string[] = interaction.options.data.map(opt => opt.value?.toString() ?? '');

    const discordTag: string =
      interaction.user.discriminator === '0'
        ? interaction.user.username
        : `${interaction.user.username}#${interaction.user.discriminator}`;

    await usersAPI.findOrCreateUser(interaction.user.id, discordTag);

    const roles: AuthorInfo['roles'] =
      interaction.member && 'roles' in interaction.member
        ? interaction.member.roles instanceof GuildMemberRoleManager
          ? Array.from(interaction.member.roles.cache.values()).map((role: Role) => ({
              id: role.id,
              name: role.name,
              color: role.color,
              hexColor: role.hexColor,
              managed: role.managed,
            }))
          : []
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
    
    // Maintenance
    const maintenance = await checkCommandActive(dto, lang);
    if (!maintenance.allowed) {
      return replyUI(
        interaction,
        { message: maintenance.message!, type: 'error' },
        lang,
        commandName,
        discordTag,
        authorInfo.avatarUrl
      );
    }
    
    // Permissions
    const perm: { allowed: boolean; message?: string } = checkPermissions(dto, { strict: true }, lang);
    console.log("Permission check result:", perm);
    if (!perm.allowed) {
      return replyUI(interaction, { message: perm.message!, type: 'error' }, lang, commandName, discordTag, authorInfo.avatarUrl);
    }

    // Cooldown
    if (!checkCooldown(dto, interaction, Number(process.env.COOLDOWN_SECONDS), lang)) return;

    try {
      const handler = getPaginatedHandler(dto.name, dto, lang);
      if (handler) {
        const res = await commandsAPI.executeCommand(dto);
        return sendPaginatedUI(
          interaction,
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
        return replyUI(interaction, res, lang, commandName, discordTag, authorInfo.avatarUrl);
      }
    } catch (err) {
      console.error(err);
      return replyUI(
        interaction,
        { message: tBot(lang, 'BACKEND_DOWN'), type: 'error' },
        lang,
        commandName,
        discordTag,
        authorInfo.avatarUrl
      );
    }
  });
};