import { api } from "@/lib/axions"

export type BulkMessagePayload = {
  message: string
  target: "active" | "inactive" | "todos"
  days: number
}

export const messagingService = {
  async sendBulk(payload: BulkMessagePayload): Promise<void> {
    await api.post("/admin/send-massive-sms/", payload)
  },
}
