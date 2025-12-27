import { Client } from 'discord.js';
import { EventEmitter } from 'events';

const eventEmitter = new EventEmitter();

export const registerEvents = (client: Client) => {
  client.on('ready', () => {
    console.log(`Logged in as ${client.user?.tag}!`);
  });

  client.on('messageCreate', (message) => {
    if (message.author.bot) return;
    console.log("Received message: ", message.content);
    console.log("Message author: ", message.author.tag);
    console.log("Message channel: ", message.channel.id);
    console.log("Message guild: ", message.guild?.id);
    console.log("Message mentions: ", message.mentions.users.map(u => u.tag).join(", "));
    if (message.content === '!ping') {
      message.reply('Pong!');
    }
  });

  // Additional event listeners can be registered here
};