import { formatNumber } from "@/components/painel/format";
import type { ReviewsQuery } from "@/services/reviews.service";
import { longDay, toDay } from "@/utils/days";
import { clock, dayName } from "@/utils/orders";

export type ReviewFilter = "all" | "low" | "commented" | "hidden";

export const reviewFilters: { value: ReviewFilter; label: string }[] = [
  { value: "all", label: "Todas" },
  { value: "low", label: "Até 3 estrelas" },
  { value: "commented", label: "Com comentário" },
  { value: "hidden", label: "Ocultas" },
];

export const filterParams: Record<ReviewFilter, Partial<ReviewsQuery>> = {
  all: {},
  low: { max_rating: 3 },
  commented: { has_comment: true },
  hidden: { is_visible: false },
};

const words = ["Muito mau", "Muito mau", "Mau", "Razoável", "Bom", "Muito bom"];

export const ratingWord = (rating: number): string =>
  words[Math.min(5, Math.max(0, Math.floor(rating)))];

export const reviewsText = (count: number): string =>
  `${formatNumber(count)} ${count === 1 ? "avaliação" : "avaliações"}`;

export function reviewDate(value: string, now: number): string {
  const day = dayName(value, now);
  return day ? `${day}, ${clock(value)}` : longDay(toDay(value), now);
}

export function reviewMoment(value: string, now: number): string {
  const day = dayName(value, now);
  return day
    ? `${day.toLowerCase()} às ${clock(value)}`
    : longDay(toDay(value), now);
}
