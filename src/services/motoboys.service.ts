import api from "@/services/api"
import { Motoboy } from "@/types/motoboy"

export const MotoboysService = {
  async getAll(): Promise<Motoboy[]> {
    const { data } = await api.get("/admin/motoboys/")
    return Array.isArray(data) ? data : [data]
  },

  async delete(id: string) {
    return api.delete(`/admin/delete-motoboy/${id}/`)
  },
}