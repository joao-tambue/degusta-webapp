import type { PromotionStatus } from "@/components/painel/promotion-card";
import { dishTone, type Tone } from "@/components/painel/tones";
import type { Coupon } from "@/services/coupons.service";
import type { Promotion } from "@/services/promotions.service";
import { dayRange, longDay, toDay } from "@/utils/days";
import { clock } from "@/utils/orders";

export function promotionStatus(
  { startDay, endDay, enabled }: Promotion,
  now: number,
): PromotionStatus {
  const today = toDay(now);
  if (endDay && endDay < today) return "ended";
  if (!endDay) return "off";
  if (startDay && startDay > today) return "scheduled";
  return enabled === false ? "off" : "active";
}

export const canToggle = (promotion: Promotion, now: number): boolean => {
  const status = promotionStatus(promotion, now);
  return status === "active" || (status === "off" && Boolean(promotion.endDay));
};

const order: PromotionStatus[] = ["active", "scheduled", "off", "ended"];

export const sortPromotions = (promotions: Promotion[], now: number) =>
  [...promotions].sort(
    (a, b) =>
      order.indexOf(promotionStatus(a, now)) -
        order.indexOf(promotionStatus(b, now)) || b.id - a.id,
  );

export const promotionTone = ({ id, title, dishes }: Promotion): Tone =>
  dishTone({ id, name: `${dishes[0]?.name ?? ""} ${title}` });

export const promotionDates = (promotion: Promotion, now: number): string =>
  dayRange(promotion.startDay, promotion.endDay, now);

export const promotionsSummary = (count: number): string =>
  count === 0
    ? "Nenhuma ativa agora"
    : `${count} ${count === 1 ? "ativa" : "ativas"} agora`;

export function couponEnded(coupon: Coupon, now: number): string | undefined {
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
    return "Expirado";
  }
  if (coupon.max_uses > 0 && coupon.current_uses >= coupon.max_uses) {
    return "Esgotado";
  }
  return undefined;
}

export function couponValidity(
  { expires_at }: Coupon,
  now: number,
  withTime = true,
): string {
  if (!expires_at) return "Sem prazo";
  const day = longDay(toDay(expires_at), now);
  if (new Date(expires_at).getTime() < now) return `Acabou a ${day}`;
  return withTime ? `Até ${day}, ${clock(expires_at)}` : `Até ${day}`;
}

export const couponsSummary = (count: number): string =>
  count === 0
    ? "Nenhum cupão ativo"
    : `${count} ${count === 1 ? "cupão ativo" : "cupões ativos"}`;
