import { commandsAPI } from '../services';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';
import { ExecuteCommandPayload } from '../types/commands.type';
import { Roles } from '../config/roles.config';

export async function checkCommandActive(dto: ExecuteCommandPayload, lang: BotLang) {
  try {
    const status: { isActive: boolean } = await commandsAPI.getCommandStatus(dto.name);
    console.log("dto", dto);

    const userRoles: string[] = dto?.authorInfo?.roles.map(r => r.name) ?? [];
    const isAdmin: boolean = userRoles.some(r => Roles.admin.includes(r));
    
    if (!status.isActive && !isAdmin) {
      return {
        allowed: false,
        message: tBot(lang, 'COMMAND_MAINTENANCE'),
      };
    }

    return { allowed: true };
  } catch (err) {
    console.error('Error checking command status:', err);
    return { allowed: false, message: tBot(lang, 'BACKEND_DOWN') };
  }
}