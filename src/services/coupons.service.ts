import { api } from "@/lib/axions"

export type Coupon = {
  id: number
  code: string
  discount_percent: number | string
  is_public?: boolean
  is_valid?: boolean
  max_uses: number
  current_uses: number
  expires_at: string | null
  products: number[]
}

export type CreateCouponDTO = {
  code: string
  discount_percent: number
  is_public?: boolean
  max_uses?: number
  expires_at: string | null
  products?: number[]
}

export const couponsService = {
  async getAll(): Promise<Coupon[]> {
    const { data } = await api.get<Coupon[]>("/admin/coupons/")
    return data
  },

  async create(payload: CreateCouponDTO): Promise<void> {
    await api.post("/admin/coupons/create/", payload)
  },

  async update(id: number, payload: Partial<CreateCouponDTO>): Promise<void> {
    await api.patch(`/admin/coupons/${id}/update/`, payload)
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/coupons/${id}/delete/`)
  },
}
