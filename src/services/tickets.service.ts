import { api } from "@/lib/axions";

export interface TicketOrderItem {
  id: number;
  product: number;
  product_name?: string;
  qty: number;
  notes?: string;
}

export interface Ticket {
  id: number;
  order: number;
  customer_name?: string;
  status: string;
  items: TicketOrderItem[];
  items_summary?: string;
  printed: boolean;
  created_at: string;
}

export interface TicketDetail extends Ticket {
  delivery_address?: string;
  payment_method?: string;
  notes?: string;
}

export const ticketsService = {
  async getAll(): Promise<Ticket[]> {
    const { data } = await api.get<Ticket[]>("/admin/tickets/");
    return data;
  },

  async getById(id: number): Promise<TicketDetail> {
    const { data } = await api.get<TicketDetail>(`/admin/tickets/${id}/`);
    return data;
  },

  async getPreview(id: number): Promise<Blob> {
    const { data } = await api.get<Blob>(`/admin/tickets/${id}/preview/`, {
      responseType: "blob",
    });
    return data;
  },

  async getPrint(id: number): Promise<Blob> {
    const { data } = await api.get<Blob>(`/admin/tickets/${id}/print/`, {
      responseType: "blob",
    });
    return data;
  },

  async markPrinted(id: number): Promise<void> {
    await api.patch(`/admin/tickets/${id}/mark-printed/`);
  },
};
