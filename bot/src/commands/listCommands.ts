import { Message } from 'discord.js';
import { MessageCommand } from '../types/messageCommand.type';
import { backendAPI } from '../services/backendAPI';

export const listCommands: MessageCommand = {
  name: 'commands',
  description: 'Liste toutes les commandes du backend',
  execute: async (message: Message, args: string[]) => {
    try {
      // Appel au backend
      const commands = await backendAPI.getCommands();
      console.log('Commands from backend:', commands);
      
      if (!commands.length) {
        await message.reply('Aucune commande pour l’instant.');
        return;
      }

      // Créer un message formaté
      const list: string = commands.map(c => `• **${c.name}** : ${c.description}`).join('\n');
      await message.reply(`**Commandes backend :**\n${list}`);
    } catch (error) {
      console.error('Erreur getCommands:', error);
      await message.reply('Impossible de récupérer les commandes depuis le backend.');
    }
  },
};