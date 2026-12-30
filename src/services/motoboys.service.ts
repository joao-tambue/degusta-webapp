import { Motoboy } from "@/components/motoboy/types/motoboy"
import { api } from "@/lib/axions"

export type CourierPayload = Omit<Motoboy, "id">

export const MotoboysService = {
  async getAll(): Promise<Motoboy[]> {
    const { data } = await api.get("/admin/motoboys/")
    return Array.isArray(data) ? data : [data]
  },

  async create(payload: CourierPayload) {
    return api.post("/admin/motoboys/", payload)
  },

  async update(id: string, payload: CourierPayload) {
    return api.put(`/admin/update-motoboy/${id}/`, payload)
  },

  async delete(id: string) {
    return api.delete(`/admin/delete-motoboy/${id}/`)
  },
}

export const OrdersService = {
  async sendToCourier(orderId: string | number, motoboyId: string) {
    return api.post(`/orders/${orderId}/send-to-courier/`, {
      courier_id: motoboyId,
    })
  },
}