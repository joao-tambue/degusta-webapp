import { api } from "@/lib/axions"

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
}
