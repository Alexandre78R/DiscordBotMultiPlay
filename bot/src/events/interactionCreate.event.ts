import { Client, Interaction, GuildMemberRoleManager, Role } from 'discord.js';
import { backendAPI } from '../services/backendAPI.service';
import { AuthorInfo } from '../types/backend.type';
import { Command } from '../types/backend.type';
import { replyUI } from '../utils/discordUI.util';

export const registerInteractionCreate = (client: Client) => {
  client.on('interactionCreate', async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const commandName: Command['name'] = interaction.commandName;
    const args: string[] = interaction.options.data.map(opt => opt.value?.toString() ?? '');

    const roles =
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
      tag: interaction.user.tag,
      bot: interaction.user.bot,
      avatarUrl: interaction.user.displayAvatarURL(),
      roles,
    };

    try {
      const res = await backendAPI.executeCommand({
        name: commandName,
        args,
        userId: interaction.user.id,
        guildId: interaction.guild?.id,
        authorInfo,
      });

      await replyUI(interaction, res);
    } catch (err) {
      console.error('Error executing command:', err);
      await replyUI(interaction, { message: 'Erreur backend.', type: 'error' });
    }
  });
};