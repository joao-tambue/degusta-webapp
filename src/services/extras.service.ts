import { api } from "@/lib/axions";

export type DishExtra = {
  id: number;
  name: string;
  price: number | string;
  image?: string | null;
  is_active: boolean;
};

export type DishExtraPayload = {
  name: string;
  price: number;
  is_active: boolean;
  image?: File;
};

const UPLOAD_TIMEOUT = 60_000;

function withImage({ image, ...fields }: Partial<DishExtraPayload>) {
  if (!image) return [fields] as const;
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, String(value));
  }
  form.append("image", image);
  return [
    form,
    {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT,
    },
  ] as const;
}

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
      ...withImage(payload),
    );
    return data;
  },

  async update(
    id: number,
    payload: Partial<DishExtraPayload>,
  ): Promise<DishExtra> {
    const { data } = await api.patch<DishExtra>(
      `/admin/product-extras/${id}/`,
      ...withImage(payload),
    );
    return data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/product-extras/${id}/`);
  },
};
