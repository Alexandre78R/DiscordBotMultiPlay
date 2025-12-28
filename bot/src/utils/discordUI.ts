import {
  ChatInputCommandInteraction,
  Message,
  EmbedBuilder,
  ColorResolvable,
} from 'discord.js';

export type UIType = 'success' | 'error' | 'warning' | 'info';

const COLORS: Record<UIType, ColorResolvable> = {
  success: 0x57F287,
  error: 0xED4245,
  warning: 0xFEE75C,
  info: 0x5865F2,
};

const TITLES: Record<UIType, string> = {
  success: '✅ Succès',
  error: '❌ Erreur',
  warning: '⚠️ Attention',
  info: 'ℹ️ Info',
};

export const createEmbed: (type: UIType, message: string) => EmbedBuilder = (type: UIType, message: string) => {
  return new EmbedBuilder()
    .setColor(COLORS[type])
    .setTitle(TITLES[type])
    .setDescription(message)
    .setTimestamp();
};

export const replyUI: (ctx: ChatInputCommandInteraction | Message, res: { message: string; type: UIType }) => Promise<any> = async (
  ctx: ChatInputCommandInteraction | Message,
  res: { message: string; type: UIType },
) => {
  const embed: EmbedBuilder = createEmbed(res.type, res.message);

  if ('reply' in ctx && 'isChatInputCommand' in ctx) {
    return ctx.reply({
      embeds: [embed],
      ephemeral: res.type === 'error',
    });
  }

  return ctx.reply({ embeds: [embed] });
};