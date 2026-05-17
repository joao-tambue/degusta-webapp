export enum Role {
  SUPERADMIN = "SUPERADMIN",
  ADMIN = "ADMIN",
}

export const roleMap: Record<number, Role> = {
  1: Role.SUPERADMIN,
  2: Role.ADMIN,
};

/**
 * Maps each feature key to the roles that are allowed to access it.
 * Add new features here — the rest of the app picks them up automatically.
 */
export const permissions = {
  DASHBOARD: [Role.ADMIN, Role.SUPERADMIN],
  PRODUCTS: [Role.ADMIN, Role.SUPERADMIN],
  MARKETING: [Role.SUPERADMIN],
  MOTOBOYS: [Role.SUPERADMIN],
  SETTINGS: [Role.SUPERADMIN],
} as const satisfies Record<string, Role[]>;

export type PermissionKey = keyof typeof permissions;

/**
 * Returns true if the given role is allowed to access the feature.
 *
 * @example
 *   can(Role.ADMIN, "MARKETING")   // false
 *   can(Role.SUPERADMIN, "SETTINGS") // true
 */
export function can(
  userRole: Role | string | null | undefined,
  feature: PermissionKey,
): boolean {
  if (!userRole) return false;
  return (permissions[feature] as string[]).includes(userRole);
}

/**
 * Returns all permission keys the given role has access to.
 *
 * @example
 *   getAllowed(Role.ADMIN) // ["DASHBOARD", "PRODUCTS"]
 */
export function getAllowed(
  userRole: Role | string | null | undefined,
): PermissionKey[] {
  if (!userRole) return [];
  return (Object.keys(permissions) as PermissionKey[]).filter((key) =>
    (permissions[key] as string[]).includes(userRole),
  );
}