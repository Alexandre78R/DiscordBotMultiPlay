import { ExecuteCommandPayload, RoleInfo } from '../types/commands.type';
import { Roles } from '../config/roles.config';
import { CommandRoles } from '../config/command-permissions.config';
import { BotLang } from '../config/bot-locales';
import { tBot } from '../utils/tBot';

type RoleCategory = 'admin' | 'mod' | 'member' | 'unknown' | 'everyone';

/**
 * Middleware qui vérifie si un utilisateur peut exécuter une commande
 */
export function checkPermissions(dto: ExecuteCommandPayload, options?: { strict?: boolean }, lang: BotLang = 'en') {
  const allowedRoles: RoleCategory[] = CommandRoles[dto.name] ?? ['everyone'];
  const strict: boolean = options?.strict ?? false;

  const userRoles: RoleCategory[] = dto.authorInfo.roles?.map((r: RoleInfo) => {
    if (Roles.admin.includes(r.name)) return 'admin';
    if (Roles.mod.includes(r.name)) return 'mod';
    if (Roles.member.includes(r.name)) return 'member';
    return strict ? 'unknown' : null;
  }).filter(Boolean) as RoleCategory[] ?? [];

  

  const allowed: boolean = allowedRoles.some(role => role === 'everyone' || userRoles.includes(role));

  if (!allowed) {
    return {
      allowed: false,
      message: tBot(lang, 'PERMISSION_DENIED'),
    };
  }

  return { allowed: true };
}