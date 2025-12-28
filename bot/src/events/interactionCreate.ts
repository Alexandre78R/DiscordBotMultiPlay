import { Client, Interaction, GuildMemberRoleManager } from 'discord.js';
import { backendAPI } from '../services/backendAPI';
import { AuthorInfo } from '../types/backend.type';

export const registerInteractionCreate = (client: Client) => {
  client.on('interactionCreate', async (interaction: Interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const commandName = interaction.commandName;
    const args = interaction.options.data.map(opt => opt.value?.toString() ?? '');

    const roles = interaction.member && 'roles' in interaction.member && interaction.member.roles instanceof GuildMemberRoleManager
      ? interaction.member.roles.cache.map(r => ({
          id: r.id,
          name: r.name,
          color: r.color,
          hexColor: r.hexColor,
          managed: r.managed,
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

      if (res?.reply) await interaction.reply(res.reply);
      else await interaction.reply({ content: 'No response.', ephemeral: true });
    } catch (err) {
      console.error(err);
      await interaction.reply({ content: 'Erreur backend.', ephemeral: true });
    }
  });
};