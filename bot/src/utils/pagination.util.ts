import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  Message,
  ChatInputCommandInteraction,
  ComponentType,
  InteractionReplyOptions,
} from 'discord.js';
import { Paginated } from '../types/pagination.type';
import { Target, getTargetUserId } from './discordTarget.util';
import { botLocales, BotLang } from '../config/bot-locales';

export async function sendPaginatedEmbed<T>(
  target: Target,
  fetchPage: (page: number) => Promise<Paginated<T>>,
  renderLine: (item: T, index: number) => string,
  title: string,
  lang: BotLang = 'en',      // <-- ajoute le paramètre langue
  timeoutMs = 120000,        // 2 minutes
) {
  let currentPage: number = 1;
  const isInteraction: boolean = target instanceof ChatInputCommandInteraction;

  const buildButtons = (page: number, total: number) =>
    new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId('prev')
        .setLabel('◀')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page <= 1),

      new ButtonBuilder()
        .setCustomId('page')
        .setLabel(`${page}/${total}`)
        .setStyle(ButtonStyle.Primary)
        .setDisabled(true),

      new ButtonBuilder()
        .setCustomId('next')
        .setLabel('▶')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page >= total),
    );

  const buildEmbed = (res: Paginated<T>) =>
    new EmbedBuilder()
      .setTitle(title)
      .setDescription(
        res.data.length > 0
          ? res.data
              .map(
                (item, i) =>
                  `${(res.meta.page - 1) * res.meta.limit + i + 1}. ${renderLine(
                    item,
                    i,
                  )}`,
              )
              .join('\n')
          : botLocales[lang].EMPTY_LIST,
      )
      .setFooter({ text: `Total: ${res.meta.total}` });

  const first: Paginated<T> = await fetchPage(currentPage);

  const payload = {
    embeds: [buildEmbed(first)],
    components: [buildButtons(first.meta.page, first.meta.totalPages)],
  } satisfies InteractionReplyOptions;

  const msg =
    isInteraction
      ? await target.reply({ ...payload, fetchReply: true })
      : await target.reply(payload);

  const collector = msg.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: timeoutMs,
  });

  collector.on('collect', async (btn) => {
    const userId: string = getTargetUserId(target);

    if (btn.user.id !== userId) {
      return btn.reply({
        content: botLocales[lang].NOT_YOUR_BUTTON,
        ephemeral: true,
      });
    }

    if (btn.customId === 'prev') currentPage--;
    if (btn.customId === 'next') currentPage++;

    const res: Paginated<T> = await fetchPage(currentPage);

    if (currentPage < 1 || currentPage > res.meta.totalPages) {
      return btn.reply({
        content: botLocales[lang].PAGE_OUT_OF_BOUNDS.replace(
          '{page}',
          currentPage.toString(),
        ),
        ephemeral: true,
      });
    }

    await btn.update({
      embeds: [buildEmbed(res)],
      components: [buildButtons(res.meta.page, res.meta.totalPages)],
    });
  });

  collector.on('end', () => {
    msg.edit({ components: [] }).catch(() => null);
  });
}