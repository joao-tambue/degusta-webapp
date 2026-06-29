import { api } from "@/lib/axions"

export type Ticket = {
  id: number
  order: number
  ticket_number: string
  items_summary: string
  printed: boolean
  created_at: string
}

export const ticketsService = {
  async listUnprinted(): Promise<Ticket[]> {
    const { data } = await api.get<Ticket[]>("/admin/tickets/")
    return data
  },

  async getById(id: number): Promise<Ticket> {
    const { data } = await api.get<Ticket>(`/admin/tickets/${id}/`)
    return data
  },

  async getPreviewUrl(id: number): Promise<string> {
    const { data } = await api.get(`/admin/tickets/${id}/preview/`, {
      responseType: "text",
    })
    return data as unknown as string
  },

  async printPdf(id: number): Promise<{ id: number; printed: boolean; pdf_url: string }> {
    const { data } = await api.post(`/admin/tickets/${id}/print/`)
    return data
  },

  async markPrinted(id: number): Promise<{ id: number; printed: boolean }> {
    const { data } = await api.post(`/admin/tickets/${id}/mark-printed/`)
    return data
  },
}
