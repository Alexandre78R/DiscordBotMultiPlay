export const Roles: Record<'member' | 'mod' | 'admin', string[]> = {
  member: process.env.ROLE_MEMBER?.split(',').map(r => r.trim()) ?? ['member'],
  mod: process.env.ROLE_MOD?.split(',').map(r => r.trim()) ?? ['mod', 'admin'],
  admin: process.env.ROLE_ADMIN?.split(',').map(r => r.trim()) ?? ['admin'],
};