import { api } from "@/lib/axions";

export type DishExtra = {
  id: number;
  name: string;
  price: number | string;
  is_active: boolean;
};

export type DishExtraPayload = {
  name: string;
  price: number;
  is_active: boolean;
};

export const extrasService = {
  async getAll(dishId: number): Promise<DishExtra[]> {
    const { data } = await api.get<DishExtra[]>(`/products/${dishId}/extras/`, {
      params: { include_inactive: true },
    });
    return data;
  },

  async create(dishId: number, payload: DishExtraPayload): Promise<DishExtra> {
    const { data } = await api.post<DishExtra>(
      `/products/${dishId}/extras/`,
      payload,
    );
    return data;
  },

  async update(
    id: number,
    payload: Partial<DishExtraPayload>,
  ): Promise<DishExtra> {
    const { data } = await api.patch<DishExtra>(
      `/admin/product-extras/${id}/`,
      payload,
    );
    return data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/product-extras/${id}/`);
  },
};
