// import { AppSidebar } from "./app-sidebar"
// import { navConfig } from "@/data/side-bar-data"
// import { permissions } from "@/utils/permissions/rbac"
// import { can } from "@/utils/permissions/can"
// import { getCurrentUser } from "@/server/auth/get-current-user"

// export async function AppSidebarServer() {
//   const user = await getCurrentUser()

//   const navItems = user
//     ? navConfig.filter(item =>
//         can(user.role, permissions[item.permission])
//       )
//     : []

//   return (
//     <AppSidebar
//       user={
//         user
//           ? { name: user.name, email: user.email }
//           : undefined
//       }
//       navItems={navItems}
//     />
//   )
// }