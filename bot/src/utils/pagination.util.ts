// pagination.util.ts - CODE COMPLET FONCTIONNEL
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ComponentType,
  ChatInputCommandInteraction,
  Message,
} from 'discord.js';
import { Paginated } from '../types/pagination.type';
import { botLocales, BotLang } from '../config/bot-locales';

export async function sendPaginatedEmbedInteraction<T>(
  interaction: ChatInputCommandInteraction,
  fetchPage: (page: number) => Promise<Paginated<T>>,
  renderLine: (item: T, index: number) => string,
  title: string,
  lang: BotLang = 'en',
  timeoutMs = 120000,
) {
  let currentPage = 1;

  const buildButtons = (page: number, totalPages: number) =>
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

  const buildEmbed = (res: Paginated<T>, page: number) =>
    new EmbedBuilder()
      .setTitle(title)
      .setDescription(
        res.data.length > 0
          ? res.data.map((item, i) => `${(page - 1) * res.meta.limit + i + 1}. ${renderLine(item, i)}`).join('\n')
          : botLocales[lang].EMPTY_LIST
      )
      .setFooter({ text: `Page ${page}/${res.meta.totalPages || 1} | Total: ${res.meta.total}` });

  const first = await fetchPage(1);
  
  await interaction.reply({
    embeds: [buildEmbed(first, 1)],
    components: [buildButtons(1, first.meta.totalPages || 1)],
  });

  const msg = await interaction.fetchReply();
  const collector = msg.createMessageComponentCollector({ 
    componentType: ComponentType.Button, 
    time: timeoutMs 
  });

  collector.on('collect', async (btn) => {
    if (btn.user.id !== interaction.user.id) {
      return btn.reply({ content: botLocales[lang].NOT_YOUR_BUTTON, ephemeral: true });
    }

    await btn.deferUpdate();

    if (btn.customId === 'prev') currentPage = Math.max(1, currentPage - 1);
    if (btn.customId === 'next') currentPage = Math.min(first.meta.totalPages || 1, currentPage + 1);

    const res = await fetchPage(currentPage);
    
    await btn.editReply({
      embeds: [buildEmbed(res, currentPage)],
      components: [buildButtons(currentPage, res.meta.totalPages || 1)],
    });
  });

  collector.on('end', () => msg.edit({ components: [] }).catch(() => null));
}

export async function sendPaginatedEmbedMessage<T>(
  message: Message,
  fetchPage: (page: number) => Promise<Paginated<T>>,
  renderLine: (item: T, index: number) => string,
  title: string,
  lang: BotLang = 'en',
  timeoutMs = 120000,
) {
  let currentPage = 1;

  console.log("message", message)

  const buildButtons = (page: number, totalPages: number) =>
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

  const buildEmbed = (res: Paginated<T>, page: number) =>
    new EmbedBuilder()
      .setTitle(title)
      .setDescription(
        res.data.length > 0
          ? res.data.map((item, i) => `${(page - 1) * res.meta.limit + i + 1}. ${renderLine(item, i)}`).join('\n')
          : botLocales[lang].EMPTY_LIST
      )
      .setFooter({ text: `Page ${page}/${res.meta.totalPages || 1} | Total: ${res.meta.total}` });

  const first = await fetchPage(1);
  const msg = await message.reply({
    embeds: [buildEmbed(first, 1)],
    components: [buildButtons(1, first.meta.totalPages || 1)],
  });

  const collector = msg.createMessageComponentCollector({ 
    componentType: ComponentType.Button, 
    time: timeoutMs 
  });

  collector.on('collect', async (btn) => {
    if (btn.user.id !== message.author.id) {
      return btn.reply({ content: botLocales[lang].NOT_YOUR_BUTTON, ephemeral: true });
    }

    await btn.deferUpdate();

    if (btn.customId === 'prev') currentPage = Math.max(1, currentPage - 1);
    if (btn.customId === 'next') currentPage = Math.min(first.meta.totalPages || 1, currentPage + 1);

    const res = await fetchPage(currentPage);
    
    await btn.editReply({
      embeds: [buildEmbed(res, currentPage)],
      components: [buildButtons(currentPage, res.meta.totalPages || 1)],
    });
  });

  collector.on('end', () => msg.edit({ components: [] }).catch(() => null));
}
