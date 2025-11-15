export type Role = 'SUPERADMIN' | 'ADMIN';

export const canAccessConfig = (role: Role) => role === 'SUPERADMIN';
export const canAccessAll = (role: Role) => role === 'SUPERADMIN' || role === 'ADMIN';