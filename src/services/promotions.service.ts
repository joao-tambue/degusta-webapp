import { api } from "@/lib/axions";
import type { Product } from "@/components/products/types/product";
import { parseDay, type Day } from "@/utils/days";

type ApiPromotion = {
  id: number;
  title: string;
  cover: string | null;
  discount_percent: number | string | null;
  start_date: string | null;
  end_date: string | null;
  products?: Product[];
  is_active?: boolean;
};

export type Promotion = {
  id: number;
  title: string;
  cover: string | null;
  discountPercent: number;
  startDay: Day | null;
  endDay: Day | null;
  dishes: Product[];
  enabled?: boolean;
};

export type PromotionPayload = {
  title: string;
  discountPercent: number;
  startDay: Day;
  endDay: Day;
  cover?: File;
};

export type DishChange = { added: number[]; removed: number[] };

const readPromotion = (
  item: ApiPromotion,
  activeIds?: Set<number>,
): Promotion => ({
  id: item.id,
  title: item.title,
  cover: item.cover,
  discountPercent: Number(item.discount_percent) || 0,
  startDay: parseDay(item.start_date),
  endDay: parseDay(item.end_date),
  dishes: item.products ?? [],
  enabled: item.is_active ?? activeIds?.has(item.id),
});

function promotionForm(payload: PromotionPayload): FormData {
  const form = new FormData();
  form.append("title", payload.title);
  form.append("discount_percent", String(payload.discountPercent));
  form.append("start_date", payload.startDay);
  form.append("end_date", payload.endDay);
  if (payload.cover) form.append("cover", payload.cover);
  return form;
}

const upload = {
  headers: { "Content-Type": "multipart/form-data" },
  timeout: 60_000,
};

async function getActiveIds(): Promise<Set<number> | undefined> {
  try {
    const { data } = await api.get<ApiPromotion[]>("/admin/marketing/active/", {
      params: { _: Date.now() },
    });
    return new Set(data.map(({ id }) => id));
  } catch {
    return undefined;
  }
}

export const promotionsService = {
  async getAll(): Promise<Promotion[]> {
    const [{ data }, activeIds] = await Promise.all([
      api.get<ApiPromotion[]>("/admin/marketing/"),
      getActiveIds(),
    ]);
    return data.map((item) => readPromotion(item, activeIds));
  },

  async create(payload: PromotionPayload): Promise<Promotion> {
    const { data } = await api.post<{ marketing: ApiPromotion }>(
      "/admin/marketing/create/",
      promotionForm(payload),
      upload,
    );
    return readPromotion(data.marketing);
  },

  async update(id: number, payload: PromotionPayload): Promise<void> {
    await api.put(
      `/admin/marketing/${id}/update/`,
      promotionForm(payload),
      upload,
    );
  },

  async setEnabled(id: number, enabled: boolean): Promise<void> {
    await api.post(
      `/admin/marketing/${id}/${enabled ? "activate" : "deactivate"}/`,
    );
  },

  async changeDishes(id: number, change: DishChange): Promise<void> {
    if (change.added.length > 0) {
      await api.post(`/admin/marketing/${id}/add-products/`, {
        products: change.added,
      });
    }
    if (change.removed.length > 0) {
      await api.post(`/admin/marketing/${id}/remove-products/`, {
        products: change.removed,
      });
    }
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/marketing/${id}/delete/`);
  },
};
