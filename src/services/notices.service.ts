import { api } from "@/lib/axions";

export type ServerNotice = {
  id: number;
  title: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

const PAGE_SIZE = 50;

export const noticesService = {
  async getLatest(): Promise<ServerNotice[]> {
    const { data } = await api.get<ServerNotice[]>("/my-notifications/", {
      params: { page: 1, page_size: PAGE_SIZE },
    });
    return data;
  },

  async markRead(id: number): Promise<void> {
    await api.post(`/mark-notification-read/${id}/`);
  },

  async markAllRead(): Promise<void> {
    await api.post("/mark-all-notifications-read/");
  },
};
