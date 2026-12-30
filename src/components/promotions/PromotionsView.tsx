"use client";

import {
  PanelButton,
  PromotionCard,
  RemoveWindow,
  StateMessage,
} from "@/components/painel";
import type { PromotionList } from "@/hooks/usePromotions";
import { useTask } from "@/hooks/useTask";
import { useWindow, type WindowState } from "@/hooks/useWindow";
import type { Promotion } from "@/services/promotions.service";
import {
  canToggle,
  promotionDates,
  promotionStatus,
  promotionTone,
  sortPromotions,
} from "@/utils/promotions";
import { PickDishesDrawer } from "./PickDishesDrawer";
import { PromotionDrawer } from "./PromotionDrawer";
import { PromotionCardsSkeleton } from "./PromotionsSkeleton";

type Props = {
  list: PromotionList;
  now: number;
  editing: WindowState<Promotion>;
};

export function PromotionsView({ list, now, editing }: Props) {
  const picking = useWindow<Promotion>();
  const removing = useWindow<Promotion>();
  const toggling = useTask();

  function toggle(promotion: Promotion) {
    const enable = promotionStatus(promotion, now) !== "active";
    void toggling.run(() => list.setEnabled(promotion.id, enable), {
      done: enable ? "Promoção ativada" : "Promoção desativada",
      failed: enable
        ? "Não deu para ativar a promoção"
        : "Não deu para desativar a promoção",
    });
  }

  function renderList() {
    if (list.loading) return <PromotionCardsSkeleton />;
    if (list.failed) {
      return (
        <StateMessage
          icon="promocoes"
          tone="manga"
          title="Não conseguimos carregar as promoções"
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
    if (list.promotions.length === 0) {
      return (
        <StateMessage
          icon="promocoes"
          tone="manga"
          title="Ainda não há promoções"
          text="Cria a primeira e destaca os pratos que queres vender mais."
          className="pt-6 lg:py-[78px]"
        >
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editing.show()}
          >
            Nova promoção
          </PanelButton>
        </StateMessage>
      );
    }
    return (
      <div className="grid gap-4 lg:grid-cols-[repeat(auto-fill,minmax(310px,1fr))] lg:gap-6">
        {sortPromotions(list.promotions, now).map((promotion) => (
          <PromotionCard
            key={promotion.id}
            title={promotion.title}
            dates={promotionDates(promotion, now)}
            discountPercent={promotion.discountPercent}
            status={promotionStatus(promotion, now)}
            image={promotion.cover ?? promotion.dishes[0]?.image}
            tone={promotionTone(promotion)}
            onPickDishes={() => picking.show(promotion)}
            onEdit={() => editing.show(promotion)}
            onToggle={
              canToggle(promotion, now) ? () => toggle(promotion) : undefined
            }
            onDelete={() => removing.show(promotion)}
            busy={toggling.busy}
          />
        ))}
      </div>
    );
  }

  return (
    <>
      {renderList()}
      <PromotionDrawer
        key={`promocao-${editing.key}`}
        open={editing.open}
        promotion={editing.item}
        onClose={editing.close}
        onSave={async (payload) => {
          if (editing.item) return list.update(editing.item.id, payload);
          picking.show(await list.create(payload));
        }}
      />
      {picking.item && (
        <PickDishesDrawer
          key={`pratos-${picking.key}`}
          open={picking.open}
          promotion={picking.item}
          onClose={picking.close}
          onSave={(change) => list.changeDishes(picking.item?.id ?? 0, change)}
        />
      )}
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item?.title ?? ""}
        noun="promoção"
        text="Os pratos voltam ao preço normal. Não dá para voltar atrás."
        done="Promoção removida"
        onRemove={() => list.remove(removing.item?.id ?? 0)}
      />
    </>
  );
}
