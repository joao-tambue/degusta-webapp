export type PermissionKey = "DASHBOARD" | "PRODUCTS" | "MARKETING" | "MOTOBOYS" | "SETTINGS" | "TICKETS";

/**
 * Maps role names to the sidebar features they can access.
 * Add new roles here as you create them in the backend.
 */
export const ROLE_FEATURES: Record<PermissionKey, string[]> = {
  DASHBOARD: ["SUPERADMIN", "ADMIN", "MARKETING"],
  PRODUCTS: ["SUPERADMIN", "ADMIN"],
  MARKETING: ["SUPERADMIN", "MARKETING"],
  MOTOBOYS: ["SUPERADMIN"],
  SETTINGS: ["SUPERADMIN"],
  TICKETS: ["SUPERADMIN", "ADMIN", "MARKETING"],
};

/**
 * Returns true if the given role is allowed to access the feature.
 *
 * @example
 *   can("ADMIN", "MARKETING")    // false
 *   can("SUPERADMIN", "MARKETING") // true
 *   can("MARKETING", "MARKETING")   // true
 */
export function can(
  userRole: string | null | undefined,
  feature: PermissionKey,
): boolean {
  if (!userRole) return false;
  return ROLE_FEATURES[feature].includes(userRole);
}

/**
 * Returns all feature keys the given role has access to.
 */
export function getAllowed(
  userRole: string | null | undefined,
): PermissionKey[] {
  if (!userRole) return [];
  return (Object.keys(ROLE_FEATURES) as PermissionKey[]).filter((key) =>
    ROLE_FEATURES[key].includes(userRole),
  );
}
