import { ExecuteCommandPayload, AuthorInfo } from '../types/commands.type';
import { replyUI } from '../utils/discordUI.util';
import { Roles } from '../config/roles.config';
import { ChatInputCommandInteraction, Message } from 'discord.js';
import { tBot } from '../utils/tBot';
import { BotLang } from '../config/bot-locales';

type CooldownMap = Map<string, number>; // key = userId:commandName, value = timestamp

const cooldowns: CooldownMap = new Map();

// Cooldown en secondes
const DEFAULT_COOLDOWN: number = process.env.COOLDOWN_SECONDS ? Number(process.env.COOLDOWN_SECONDS) : 60;

export const checkCooldown = (
  dto: ExecuteCommandPayload,
  ctx: ChatInputCommandInteraction | Message,
  cooldownSeconds = DEFAULT_COOLDOWN,
  lang: BotLang = 'en',
): boolean => {
  const { userId, name, authorInfo }: ExecuteCommandPayload = dto;

  // Exempt roles admin / mod
  const userRoles: string[] = authorInfo.roles?.map(r => r.name) ?? [];
  if (userRoles.some(r => Roles.admin.includes(r) || Roles.mod.includes(r))) {
    return true; // bypass cooldown
  }

//   console.log(`Checking cooldown for user ${userId} on command ${name}`);

  const key: string = `${userId}:${name}`;
  const now: number = Date.now();
  const last: number = cooldowns.get(key) ?? 0;
  const remaining: number = Math.ceil((last + cooldownSeconds * 1000 - now) / 1000);

//   console.log("Cooldown check:", { key, now, last, remaining });
  if (remaining > 0) {
    // Cooldown actif
    replyUI(
      ctx,
      { 
        message: tBot(lang, 'COOLDOWN', { remaining, name }),
        type: 'warning' 
      },
      lang,
      name,
      authorInfo.tag,
      authorInfo.avatarUrl
    );
    return false;
  }

  // Mettre à jour le timestamp
  cooldowns.set(key, now);
  return true;
};