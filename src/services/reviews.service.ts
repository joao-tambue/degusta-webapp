import { api } from "@/lib/axions";

export type Review = {
  id: number;
  product: {
    id: number;
    name: string;
    image?: string | null;
    category?: number | null;
  };
  user: { id: number; name: string; email?: string; phone: string };
  rating: number;
  comment: string;
  is_visible: boolean;
  moderated_by: { id: number; name: string } | null;
  moderated_at: string | null;
  moderation_reason: string;
  created_at: string;
  updated_at: string;
};

export type ReviewsQuery = {
  page: number;
  page_size: number;
  q?: string;
  max_rating?: number;
  has_comment?: boolean;
  is_visible?: boolean;
};

export type ReviewsPage = { count: number; results: Review[] };

export const reviewsService = {
  async getPage(params: ReviewsQuery): Promise<ReviewsPage> {
    const { data } = await api.get<ReviewsPage>("/admin/reviews/", { params });
    return data;
  },

  async setVisible(id: number, visible: boolean, reason = ""): Promise<void> {
    await api.patch(`/admin/reviews/${id}/moderation/`, {
      is_visible: visible,
      reason,
    });
  },
};
