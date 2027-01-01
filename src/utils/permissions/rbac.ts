import type { User } from "@/store/useAuthStore";

const FULL_ACCESS = "SUPERADMIN";

type Rule = { needs: string | null; roles: string[] };

const everyRole = ["ADMIN", "MARKETING"];

export const FEATURES = {
  ORDERS: { needs: "view_orders", roles: everyRole },
  SALES: { needs: "view_orders", roles: everyRole },
  DAY_STATS: { needs: "view_daily_stats", roles: everyRole },
  WEEK_STATS: { needs: "view_weekly_stats", roles: everyRole },
  TICKETS: { needs: "view_tickets", roles: everyRole },
  PRODUCTS: { needs: "manage_products", roles: ["ADMIN"] },
  MARKETING: { needs: "manage_marketing", roles: ["MARKETING"] },
  MOTOBOYS: { needs: "manage_motoboys", roles: [] },
  CUSTOMERS: { needs: "view_users", roles: [] },
  SMS: { needs: "send_sms", roles: [] },
  SETTINGS: { needs: null, roles: [] },
} satisfies Record<string, Rule>;

export type PermissionKey = "HOME" | keyof typeof FEATURES;

export type Access = Partial<Pick<User, "role" | "permissions">> | null;

export function can(
  user: Access | undefined,
  feature: PermissionKey,
): boolean {
  if (!user?.role) return false;
  if (feature === "HOME" || user.role === FULL_ACCESS) return true;
  const { needs, roles }: Rule = FEATURES[feature];
  if (!user.permissions) return roles.includes(user.role);
  return needs !== null && user.permissions.includes(needs);
}
