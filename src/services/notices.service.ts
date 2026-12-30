import { api } from "@/lib/axions";
import { httpStatus } from "@/utils/http";

export type ServerNotice = {
  id: number;
  title: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

const PAGE_SIZE = 50;
const READ_URL = "/admin/notices/read/";

export const MAX_READ_KEYS = 500;

export const noticesService = {
  async getLatest(): Promise<ServerNotice[]> {
    const { data } = await api.get<ServerNotice[]>("/my-notifications/", {
      params: { page: 1, page_size: PAGE_SIZE },
    });
    return data;
  },

  async getReadKeys(): Promise<string[] | null> {
    try {
      const { data } = await api.get<{ keys: string[] }>(READ_URL);
      return Array.isArray(data.keys) ? data.keys : null;
    } catch (error) {
      if (httpStatus(error) === 404) return null;
      throw error;
    }
  },

  async saveReadKeys(keys: string[]): Promise<string[]> {
    const { data } = await api.post<{ keys: string[] }>(READ_URL, { keys });
    return data.keys;
  },

  async markRead(id: number): Promise<void> {
    await api.post(`/mark-notification-read/${id}/`);
  },

  async markAllRead(): Promise<void> {
    await api.post("/mark-all-notifications-read/");
  },
};
