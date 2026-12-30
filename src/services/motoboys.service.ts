import { Motoboy } from "@/components/motoboy/types/motoboy"
import { api } from "@/lib/axions"

export const MotoboysService = {
  async getAll(): Promise<Motoboy[]> {
    const { data } = await api.get("/admin/motoboys/")
    return Array.isArray(data) ? data : [data]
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