import { Roles } from '../../config/roles.config';

export function isAdminRole(userRoles: string[] = []): boolean {
  return userRoles.some(r => Roles.admin.includes(r));
}

export function isModRole(userRoles: string[] = []): boolean {
  return userRoles.some(r => Roles.mod.includes(r));
}

export function isMemberRole(userRoles: string[] = []): boolean {
  return userRoles.some(r => Roles.member.includes(r));
}