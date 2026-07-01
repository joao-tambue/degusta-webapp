import { navConfig } from "@/data/side-bar-data"
import { can, Role, type PermissionKey } from "./permissions/rbac"

export function buildNavByRole(role: Role) {
  return navConfig.filter(item =>
    can(role, item.permission as PermissionKey)
  )
}
