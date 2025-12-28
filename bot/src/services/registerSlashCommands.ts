import { REST, Routes, SlashCommandBuilder } from 'discord.js';

export const registerSlashCommands = async () => {
  const commands = [
    new SlashCommandBuilder().setName('ping').setDescription('Replies with Pong!').toJSON(),
    new SlashCommandBuilder()
      .setName('say')
      .setDescription('Make the bot say something')
      .addStringOption(option => option.setName('text').setDescription('Text to say').setRequired(true))
      .toJSON(),
  ];

  console.log("commands", commands);

 const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN!);
  await rest.put(
    Routes.applicationGuildCommands(process.env.CLIENT_ID!, process.env.GUILD_ID!),
    { body: commands }
  );

  console.log('Slash commands registered for client:', process.env.CLIENT_ID);
  console.log('Slash commands registered for guild:', process.env.GUILD_ID);
};