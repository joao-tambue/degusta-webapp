import { Role } from "@/utils/permissions";

export const permissions = {
  DASHBOARD: [Role.ADMIN, Role.SUPERADMIN],
  PRODUCTS: [Role.ADMIN, Role.SUPERADMIN],
  MARKETING: [Role.SUPERADMIN],
  MOTOBoys: [Role.SUPERADMIN],
  SETTINGS: [Role.SUPERADMIN],
};