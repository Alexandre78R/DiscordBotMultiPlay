import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ComponentType,
  ChatInputCommandInteraction,
  Message,
  ColorResolvable,
} from 'discord.js';
import { Paginated } from '../types/pagination.type';
import { botLocales, BotLang } from '../config/bot-locales';
import { tBot } from './tBot';

export type UIType = 'success' | 'error' | 'warning' | 'info';

const COLORS: Record<UIType, ColorResolvable> = {
  success: 0x57f287,
  error: 0xed4245,
  warning: 0xfee75c,
  info: 0x5865f2,
};

const getTitle = (type: UIType, lang: BotLang): string => {
  const keys: Record<UIType, string> = {
    success: 'SUCCESS',
    error: 'ERROR',
    warning: 'WARNING',
    info: 'INFO',
  };
  return tBot(lang, keys[type]) || `${keys[type]} Title`;
};

const buildButtons = (page: number, totalPages: number): ActionRowBuilder<ButtonBuilder> =>
  new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId('prev')
      .setLabel('◀')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page <= 1),
    new ButtonBuilder()
      .setCustomId('page')
      .setLabel(`${page}/${totalPages}`)
      .setStyle(ButtonStyle.Primary)
      .setDisabled(true),
    new ButtonBuilder()
      .setCustomId('next')
      .setLabel('▶')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(page >= totalPages),
  );

export async function sendPaginatedUI<T>(
  ctx: ChatInputCommandInteraction | Message,
  res: { message: string; type: UIType },
  fetchPage: (page: number) => Promise<Paginated<T>>,
  renderLine: (item: T, index: number) => string,
  lang: BotLang = 'fr',
  commandName?: string,
  authorTag?: string,
  authorAvatarUrl?: string,
  timeoutMs = 120000,
): Promise<Message> {
  let currentPage = 1;
  const uiType = res.type;
  const apiMessage = res.message;

  const firstPage: Paginated<T> = await fetchPage(1);

  const buildEmbed: (pageData: Paginated<T>, page: number) => EmbedBuilder = (pageData: Paginated<T>, page: number): EmbedBuilder => {
    const description: string = pageData.data.length > 0
      ? pageData.data
          .map((item, i) => `${(page - 1) * (pageData.meta.limit || 10) + i + 1}. ${renderLine(item, i)}`)
          .join('\n')
      : botLocales[lang]?.EMPTY_LIST || '⚠️ Liste vide';

    const footerText: string = `Page ${page}/${pageData.meta.totalPages || 1} | Total: ${pageData.meta.total}${
      commandName && authorTag ? ` | ${commandName} • ${authorTag}` : ''
    }`;

    return new EmbedBuilder()
      .setColor(COLORS[uiType])
      .setTitle(getTitle(uiType, lang))
      .setDescription(`${apiMessage}\n\n${description}`)
      .setFooter({ text: footerText, iconURL: authorAvatarUrl || undefined })
      .setTimestamp();
  };

  let msg: Message;
  if ('reply' in ctx && 'isChatInputCommand' in ctx) {
    await ctx.reply({
      embeds: [buildEmbed(firstPage, 1)],
      components: [buildButtons(1, firstPage.meta.totalPages || 1)],
      ephemeral: uiType === 'error',
    });
    msg = (await ctx.fetchReply()) as Message;
  } else {
    msg = await (ctx as Message).reply({
      embeds: [buildEmbed(firstPage, 1)],
      components: [buildButtons(1, firstPage.meta.totalPages || 1)],
    });
  }

  const collector = msg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: timeoutMs,
  });

  const authorId: string = 'isChatInputCommand' in ctx ? ctx.user.id : (ctx as Message).author.id;

  collector.on('collect', async (btn) => {
    if (btn.user.id !== authorId) {
      return btn.reply({ content: botLocales[lang]?.NOT_YOUR_BUTTON || "Ce n'est pas votre bouton", ephemeral: true });
    }

    await btn.deferUpdate();

    if (btn.customId === 'prev') currentPage = Math.max(1, currentPage - 1);
    if (btn.customId === 'next') {
      currentPage = Math.min(firstPage.meta.totalPages || 1, currentPage + 1);
    }

    const pageData: Paginated<T> = await fetchPage(currentPage);

    await btn.editReply({
      embeds: [buildEmbed(pageData, currentPage)],
      components: [buildButtons(currentPage, pageData.meta.totalPages || 1)],
    });
  });

  collector.on('end', () => msg.edit({ components: [] }).catch(() => null));

  return msg;
}
