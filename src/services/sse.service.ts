import { api } from "@/lib/axions"
import { useAuthStore } from "@/store/useAuthStore"
import { BASE_URL } from "@/constants/api"

interface SseTicketResponse {
  ticket: string
  expires_in: number
}

export async function getSseUrl(channel: "notifications" | "admin_stats" = "admin_stats"): Promise<string> {
  try {
    const res = await api.post<SseTicketResponse>("/sse/ticket/", null, {
      params: { channel },
    })

    return `${BASE_URL}/sse/${channel}/?ticket=${res.data.ticket}`
  } catch (err: any) {
    console.warn("Ticket SSE falhou, a usar fallback token", err?.response?.status)
    const token = useAuthStore.getState().accessToken
    return `${BASE_URL}/sse/${channel}/?token=${token}`
  }
}
