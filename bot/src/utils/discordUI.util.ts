import {
  ChatInputCommandInteraction,
  Message,
  EmbedBuilder,
  ColorResolvable,
} from 'discord.js';

export type UIType = 'success' | 'error' | 'warning' | 'info';

const COLORS: Record<UIType, ColorResolvable> = {
  success: 0x57f287,
  error: 0xed4245,
  warning: 0xfee75c,
  info: 0x5865f2,
};

const TITLES: Record<UIType, string> = {
  success: '✅ Succès',
  error: '❌ Erreur',
  warning: '⚠️ Attention',
  info: 'ℹ️ Info',
};

export const createEmbed = (
  type: UIType,
  message: string,
  commandName?: string,
  authorTag?: string,
  authorAvatarUrl?: string,
): EmbedBuilder => {
  const embed: EmbedBuilder = new EmbedBuilder()
    .setColor(COLORS[type])
    .setTitle(TITLES[type])
    .setDescription(message)
    .setTimestamp();

  if (commandName && authorTag) {
    embed.setFooter({
      text: `Commande : ${commandName} • ${authorTag}`,
      iconURL: authorAvatarUrl,
    });
  }

  return embed;
};

export const replyUI = async (
  ctx: ChatInputCommandInteraction | Message,
  res: { message: string; type: UIType },
  commandName?: string,
  authorTag?: string,
  authorAvatarUrl?: string,
): Promise<any> => {
  const embed: EmbedBuilder = createEmbed(res.type, res.message, commandName, authorTag, authorAvatarUrl);

  if ('reply' in ctx && 'isChatInputCommand' in ctx) {
    return ctx.reply({
      embeds: [embed],
      ephemeral: res.type === 'error', // Les erreurs sont éphémères
    });
  }

  return ctx.reply({ embeds: [embed] });
};