import { api } from "@/lib/axions";

export interface LikedProductRaw {
  product_id: number;
  name: string;
  total: number;
}

export interface LikedProductsResponse {
  products: LikedProductRaw[];
}

export interface LikedProduct {
  product_id: number;
  name: string;
  total: number;
}

export const likedProductsService = {
  async getAll(): Promise<LikedProductRaw[]> {
    const { data } = await api.get<LikedProductsResponse>("/admin/liked-products/");
    return data.products;
  },
};