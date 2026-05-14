import { navConfig } from "@/data/side-bar-data"
import { permissions } from "./permissions/rbac"
import { can } from "./permissions/can"
import { Role } from "./permissions"

export function buildNavByRole(role: Role) {
  return navConfig.filter(item =>
    can(role, permissions[item.permission as keyof typeof permissions])
  )
}