import { api } from "@/lib/axions";
import {
  MarketingPost,
  MarketingApiResponse,
  CreateMarketingPostDTO,
} from "../components/marketing/types";
import { formatDateToApi } from "../utils/date.utils";

export const marketingService = {
  async getAll(): Promise<MarketingPost[]> {
    const { data } = await api.get<MarketingApiResponse[]>("/admin/marketing/");

    return data.map((item) => ({
      id: item.id,
      title: item.title,
      cover: item.cover,
      status: "scheduled",
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
    }));
  },

  async activate(id: string): Promise<void> {
    await api.post(`/admin/marketing/${id}/activate/`);
  },

  async deactivate(id: string): Promise<void> {
    await api.post(`/admin/marketing/${id}/deactivate/`);
  },

  async create(data: CreateMarketingPostDTO): Promise<void> {
    const formData = new FormData();

    if (data.title) formData.append("title", data.title);
    if (data.start_date)
      formData.append("start_date", formatDateToApi(data.start_date));
    if (data.end_date)
      formData.append("end_date", formatDateToApi(data.end_date));
    if (data.cover) formData.append("cover", data.cover);
    if (data.discount_percent !== undefined)
      formData.append("discount_percent", String(data.discount_percent));

    await api.post("/admin/marketing/create/", formData);
  },
};
