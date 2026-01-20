import { Role } from "@/utils/permissions";

export function can(userRole: Role | undefined, allowed: Role[]) {
  if (!userRole) return false;
  return allowed.includes(userRole);
}