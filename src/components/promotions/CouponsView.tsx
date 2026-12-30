"use client";

import {
  CouponRow,
  couponUses,
  DataTable,
  formatPercent,
  MobileRow,
  PanelButton,
  RemoveWindow,
  StateMessage,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import type { CouponList } from "@/hooks/usePromotions";
import { useWindow, type WindowState } from "@/hooks/useWindow";
import { panelToast } from "@/lib/panel-toast";
import type { Coupon } from "@/services/coupons.service";
import { couponEnded, couponValidity } from "@/utils/promotions";
import { lowerFirst } from "@/utils/text";
import { CouponWindow } from "./CouponWindow";
import { CouponsSkeleton } from "./PromotionsSkeleton";

type Props = {
  list: CouponList;
  now: number;
  editing: WindowState<Coupon>;
};

async function copy(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    panelToast.success(`${code} copiado`);
  } catch {
    panelToast.error("Não deu para copiar", `O código é ${code}.`);
  }
}

export function CouponsView({ list, now, editing }: Props) {
  const desktop = useIsDesktop();
  const removing = useWindow<Coupon>();
  const { coupons } = list;

  function renderList() {
    if (list.loading) return <CouponsSkeleton />;
    if (list.failed) {
      return (
        <StateMessage
          icon="promocoes"
          tone="manga"
          title="Não conseguimos carregar os cupões"
          text="Vê se tens internet e tenta outra vez."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton
            variant="dark"
            onClick={list.refresh}
            disabled={list.refreshing}
          >
            Tentar agora
          </PanelButton>
        </StateMessage>
      );
    }
    if (coupons.length === 0) {
      return (
        <StateMessage
          icon="promocoes"
          tone="manga"
          title="Ainda não há cupões"
          text="Cria o primeiro e partilha o código com os clientes."
          className="pt-6 lg:py-[78px]"
        >
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editing.show()}
          >
            Novo cupão
          </PanelButton>
        </StateMessage>
      );
    }
    if (!desktop) {
      return (
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {coupons.map((coupon) => {
            const ended = couponEnded(coupon, now);
            const uses = couponUses(coupon.current_uses, coupon.max_uses);
            return (
              <MobileRow
                key={coupon.id}
                title={coupon.code}
                detail={`${uses}, ${lowerFirst(couponValidity(coupon, now, false))}`}
                tag={
                  ended
                    ? { text: ended, tone: "neutral" }
                    : { text: "Público", tone: "info" }
                }
                value={formatPercent(coupon.discount_percent)}
                onOpen={() => editing.show(coupon)}
                className="last:border-b-0"
              />
            );
          })}
        </div>
      );
    }
    return (
      <DataTable
        className="min-w-[960px]"
        columns={[
          { label: "Código", className: "min-w-0 flex-1" },
          { label: "Desconto", className: "w-[90px]" },
          { label: "Usos", className: "w-[160px]" },
          { label: "Validade", className: "w-[200px]" },
          { label: "Quem vê", className: "w-[110px]" },
          { className: "w-[150px]" },
        ]}
      >
        {coupons.map((coupon) => (
          <CouponRow
            key={coupon.id}
            code={coupon.code}
            discountPercent={coupon.discount_percent}
            uses={coupon.current_uses}
            maxUses={coupon.max_uses}
            validity={couponValidity(coupon, now)}
            isPublic
            ended={couponEnded(coupon, now)}
            onCopy={() => void copy(coupon.code)}
            onEdit={() => editing.show(coupon)}
            onDelete={() => removing.show(coupon)}
          />
        ))}
      </DataTable>
    );
  }

  return (
    <>
      {renderList()}
      <CouponWindow
        key={editing.key}
        open={editing.open}
        coupon={editing.item}
        coupons={coupons}
        onClose={editing.close}
        onSave={(payload) =>
          editing.item
            ? list.update(editing.item.id, payload)
            : list.create(payload)
        }
        onRemove={(coupon) => {
          editing.close();
          removing.show(coupon);
        }}
        onCopy={(code) => void copy(code)}
      />
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item?.code ?? ""}
        noun="cupão"
        text="Os clientes deixam de poder usar este código."
        done="Cupão removido"
        onRemove={() => list.remove(removing.item?.id ?? 0)}
      />
    </>
  );
}
