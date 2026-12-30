import { api } from "@/lib/axions"

export const SMS_LIMIT = 160

export type BulkMessagePayload = {
  message: string
  target: "active" | "inactive" | "todos"
  days: number
}

export const messagingService = {
  async sendBulk(payload: BulkMessagePayload): Promise<{ sent?: number }> {
    const { data } = await api.post<{ sent?: number }>(
      "/admin/send-massive-sms",
      payload,
      { timeout: 120_000 },
    )
    return data
  },

  async sendOne(userId: number, message: string): Promise<void> {
    await api.post("/admin/send-sms/", { user_id: userId, message })
  },
}
