import {
  ChatInputCommandInteraction,
  Message,
  EmbedBuilder,
  ColorResolvable,
} from 'discord.js';
import { BotLang } from '../config/bot-locales';
import { tBot } from './tBot';

export type UIType = 'success' | 'error' | 'warning' | 'info';

const COLORS: Record<UIType, ColorResolvable> = {
  success: 0x57f287,
  error: 0xed4245,
  warning: 0xfee75c,
  info: 0x5865f2,
};

// 🔹 Fonction pour générer dynamiquement les titles via tBot
function getTitle(type: UIType, lang: BotLang): string {
  const keys: Record<UIType, string> = {
    success: 'SUCCESS',
    error: 'ERROR',
    warning: 'WARNING',
    info: 'INFO',
  };
  console.log("keys[type]", keys[type]);
  console.log("lang", lang);
  return tBot(lang, keys[type]);
}

/**
 * Crée un embed Discord
 */
export const createEmbed = (
  type: UIType,
  message: string | undefined | null, // 🔹 message peut être undefined
  lang: BotLang = 'fr',
  commandName?: string,
  authorTag?: string,
  authorAvatarUrl?: string,
): EmbedBuilder => {
  const embed = new EmbedBuilder()
    .setColor(COLORS[type])
    .setTitle(getTitle(type, lang))
    .setDescription(message ?? '⚠️ Unknown error') // 🔹 fallback si message undefined
    .setTimestamp();

  if (commandName && authorTag) {
    embed.setFooter({
      text: `Commande : ${commandName} • ${authorTag}`,
      iconURL: authorAvatarUrl,
    });
  }

  return embed;
};

/**
 * Reply avec UI embed
 */
export const replyUI = async (
  ctx: ChatInputCommandInteraction | Message,
  res: { message?: string; type: UIType }, // 🔹 message peut être optionnel
  lang: BotLang = 'fr',
  commandName?: string,
  authorTag?: string,
  authorAvatarUrl?: string,
) => {
  const embed = createEmbed(res.type, res.message ?? '⚠️ Unknown error', lang, commandName, authorTag, authorAvatarUrl);

  if ('reply' in ctx && 'isChatInputCommand' in ctx) {
    return ctx.reply({
      embeds: [embed],
      ephemeral: res.type === 'error',
    });
  }

  return ctx.reply({ embeds: [embed] });
};