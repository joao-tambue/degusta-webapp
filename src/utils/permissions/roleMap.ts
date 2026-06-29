export const ROLE_ID_MAP: Record<number, string> = {
  1: "SUPERADMIN",
  2: "ADMIN",
};

export function resolveRole(raw: unknown): string | null {
  if (typeof raw === "string") return raw || null;
  if (typeof raw === "number") return ROLE_ID_MAP[raw] ?? null;
  if (raw && typeof raw === "object" && "name" in raw && typeof (raw as Record<string, unknown>).name === "string") {
    return (raw as Record<string, unknown>).name as string;
  }
  return null;
}