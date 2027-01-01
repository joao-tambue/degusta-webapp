import { useAuthStore } from "@/store/useAuthStore";
import { can, type PermissionKey } from "@/utils/permissions/rbac";

export const useCan = (feature: PermissionKey): boolean =>
  useAuthStore((state) => can(state.user, feature));
