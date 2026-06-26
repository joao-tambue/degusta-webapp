import { api } from "@/lib/axions"

export type ActiveUser = {
  id: number
  name: string
  phone: string
  total_orders: number
  last_order: string
}

export const usersService = {
  async getMostActive(): Promise<ActiveUser[]> {
    const { data } = await api.get<ActiveUser[]>("/admin/most-active-users")
    return data
  },

  async getLeastActive(): Promise<ActiveUser[]> {
    const { data } = await api.get<ActiveUser[]>("/admin/most-inactive-users")
    return data
  },
}
