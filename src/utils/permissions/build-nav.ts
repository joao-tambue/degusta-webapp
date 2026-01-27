import { navConfig } from "@/data/side-bar-data"
import { permissions } from "./rbac"
import { can } from "./can"
import { Role } from "../permissions"

export function buildNavByRole(role: Role) {
  return navConfig.filter(item =>
    can(role, permissions[item.permission as keyof typeof permissions])
  )
}