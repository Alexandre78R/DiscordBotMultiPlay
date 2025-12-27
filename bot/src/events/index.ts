import { Client } from 'discord.js';

export const registerEvents = (client: Client) => {
  client.on('ready', () => {
    console.log(`Logged in as ${client.user?.tag}!`);
  });

  // Additional event listeners can be registered here
};