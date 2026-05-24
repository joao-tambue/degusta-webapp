import { Role } from "./rbac";

/**
 * Mapeia os IDs numéricos que o backend retorna para os Role enums do frontend.
 * Ajusta os valores conforme a tua base de dados.
 */
export const ROLE_ID_MAP: Record<number, Role> = {
  1: Role.SUPERADMIN,
  2: Role.ADMIN,
};

export function resolveRole(raw: unknown): Role | null {
  if (typeof raw === "string" && Object.values(Role).includes(raw as Role)) {
    return raw as Role; // já é string válida
  }
  if (typeof raw === "number") {
    return ROLE_ID_MAP[raw] ?? null;
  }
  return null;
}