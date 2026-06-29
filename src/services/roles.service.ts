import { api } from "@/lib/axions"

export type Permission = {
  id: number
  codename: string
  name: string
  description: string
}

export type Role = {
  id: number
  name: string
  permissions: Permission[]
}

export type CreateRoleDTO = {
  name: string
  permission_ids: number[]
}

export type UpdateRoleDTO = {
  name?: string
  permission_ids?: number[]
}

export const rolesService = {
  async getAll(): Promise<Role[]> {
    const { data } = await api.get<Role[]>("/admin/roles/")
    return data
  },

  async create(payload: CreateRoleDTO): Promise<Role> {
    const { data } = await api.post<Role>("/admin/create-role/", payload)
    return data
  },

  async update(id: number, payload: UpdateRoleDTO): Promise<void> {
    await api.put(`/admin/roles/${id}/`, payload)
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/roles/${id}/delete/`)
  },

  async getPermissions(): Promise<Permission[]> {
    const { data } = await api.get<Permission[]>("/admin/permissions/")
    return data
  },
}
