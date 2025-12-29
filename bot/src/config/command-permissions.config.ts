import { RoleCategory } from '../types/backend.type';

export const CommandRoles: Record<string, RoleCategory[]> = {
  ping: process.env.ROLE_PING?.split(',').map(r => r.trim()) as RoleCategory[] ?? ['member', 'mod', 'admin'],
  help: process.env.ROLE_HELP?.split(',').map(r => r.trim()) as RoleCategory[] ?? ['everyone'],
  commands: process.env.ROLE_COMMANDS?.split(',').map(r => r.trim()) as RoleCategory[] ?? ['member', 'mod', 'admin'],
};