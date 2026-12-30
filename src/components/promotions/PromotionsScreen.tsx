"use client";

import * as Tabs from "@radix-ui/react-tabs";
import {
  NoAccess,
  PanelButton,
  PanelHeader,
  Segment,
  Segments,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNow } from "@/hooks/useNow";
import { useCouponList, usePromotions } from "@/hooks/usePromotions";
import { useViewParam } from "@/hooks/useViewParam";
import { useWindow } from "@/hooks/useWindow";
import type { Coupon } from "@/services/coupons.service";
import type { Promotion } from "@/services/promotions.service";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";
import {
  couponEnded,
  couponsSummary,
  promotionsSummary,
  promotionStatus,
} from "@/utils/promotions";
import { CouponsView } from "./CouponsView";
import { PromotionsView } from "./PromotionsView";
import { SmsWindow } from "./SmsWindow";

export function PromotionsScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "MARKETING"),
  );
  return allowed ? (
    <Promotions />
  ) : (
    <NoAccess title="Promoções" area="às promoções" back={MORE_HREF} />
  );
}

function Promotions() {
  const desktop = useIsDesktop();
  const now = useNow();
  const sendsSms = useAuthStore((state) => state.user?.role === "SUPERADMIN");
  const [view, setView] = useViewParam("cupoes", "coupons", "promotions");
  const editingPromotion = useWindow<Promotion>();
  const editingCoupon = useWindow<Coupon>();
  const sms = useWindow();
  const promotionList = usePromotions();
  const couponList = useCouponList();

  const onPromotions = view === "promotions";
  const list = onPromotions ? promotionList : couponList;
  const count = onPromotions
    ? promotionList.promotions.length
    : couponList.coupons.length;
  const settled = !list.loading && !list.failed && !list.forbidden;
  const empty = settled && count === 0;

  const subtitle = onPromotions
    ? promotionsSummary(
        promotionList.promotions.filter(
          (item) => promotionStatus(item, now) === "active",
        ).length,
      )
    : couponsSummary(
        couponList.coupons.filter((item) => !couponEnded(item, now)).length,
      );

  const openNew = () =>
    onPromotions ? editingPromotion.show() : editingCoupon.show();

  const smsButton = sendsSms && onPromotions && (
    <PanelButton variant="outline" icon="conversa" onClick={() => sms.show()}>
      {desktop ? "Enviar SMS" : "SMS"}
    </PanelButton>
  );

  if (list.forbidden)
    return <NoAccess title="Promoções" area="às promoções" back={MORE_HREF} />;

  return (
    <Tabs.Root
      value={view}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4 lg:gap-5"
    >
      <PanelHeader
        title="Promoções"
        subtitle={settled && !empty ? subtitle : undefined}
        back={MORE_HREF}
      >
        {desktop && smsButton}
        {!empty && (
          <PanelButton variant="dark" icon="adicionar" onClick={openNew}>
            {!desktop
              ? onPromotions
                ? "Nova"
                : "Novo"
              : onPromotions
                ? "Nova promoção"
                : "Novo cupão"}
          </PanelButton>
        )}
      </PanelHeader>
      <div className="flex h-12 items-center justify-between gap-3">
        <Segments aria-label="Promoções e cupões">
          <Segment value="promotions">Promoções</Segment>
          <Segment value="coupons">Cupões</Segment>
        </Segments>
        {!desktop && smsButton}
      </div>

      <Tabs.Content
        value={view}
        tabIndex={-1}
        className="flex min-w-0 flex-col outline-none"
      >
        {onPromotions ? (
          <PromotionsView
            list={promotionList}
            now={now}
            editing={editingPromotion}
          />
        ) : (
          <CouponsView list={couponList} now={now} editing={editingCoupon} />
        )}
      </Tabs.Content>

      <SmsWindow key={sms.key} open={sms.open} onClose={sms.close} />
    </Tabs.Root>
  );
}
