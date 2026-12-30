import { api } from "@/lib/axions"

export type ActiveUser = {
  id: number
  name: string
  phone: string
  profile_picture?: string | null
  total_orders: number
  last_order: string | null
}

export type PanelUser = {
  id: number
  name: string
  email: string
  phone: string
  profile_picture?: string | null
  cargo: string | null
  role: string | null
  is_active: boolean
  is_staff: boolean
  data_joined: string
  orders_count: number
}

type UsersPage = { count: number; results: PanelUser[] }

const PAGE_SIZE = 100

async function loadPage(page: number): Promise<UsersPage> {
  const { data } = await api.get<UsersPage>("/admin/users/", {
    params: { page, page_size: PAGE_SIZE },
  })
  return data
}

export const usersService = {
  async getAll(): Promise<PanelUser[]> {
    const first = await loadPage(1)
    const more = Math.max(0, Math.ceil(first.count / PAGE_SIZE) - 1)
    const rest = await Promise.all(
      Array.from({ length: more }, (_, index) => loadPage(index + 2)),
    )
    return [first, ...rest].flatMap(({ results }) => results)
  },

  async getMostActive(): Promise<ActiveUser[]> {
    const { data } = await api.get<ActiveUser[]>("/admin/most-active-users/")
    return data
  },

  async getLeastActive(): Promise<ActiveUser[]> {
    const { data } = await api.get<ActiveUser[]>("/admin/most-inactive-users/")
    return data
  },
}
