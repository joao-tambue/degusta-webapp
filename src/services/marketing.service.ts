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
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
    }));
  },

  async create(data: CreateMarketingPostDTO): Promise<void> {
    const formData = new FormData();

    if (data.title) formData.append("title", data.title);
    if (data.cover) formData.append("cover", data.cover);
    if (data.start_date)
      formData.append("start_date", formatDateToApi(data.start_date));
    if (data.end_date)
      formData.append("end_date", formatDateToApi(data.end_date));
    if (data.discount_percent !== undefined)
      formData.append("discount_percent", String(data.discount_percent));

    try {
      await api.post("/admin/marketing/create/", formData, {
        headers: {
          "Content-Type": undefined,
        },
      });
    } catch (error: any) {
      console.log("ERRO API:", error.response?.data);
      throw error;
    }
      
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/admin/marketing/${id}/delete/`);
  },

  async addProducts(marketingId: string, productIds: number[]): Promise<void> {
    await api.post(`/admin/marketing/${marketingId}/add-products/`, {
      products: productIds,
    });
  },
};
