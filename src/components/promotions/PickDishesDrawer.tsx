"use client";

import { useState } from "react";
import {
  ChoiceRow,
  DishPhoto,
  dishTone,
  FilterMenu,
  formatCount,
  formatPercent,
  formatPrice,
  PanelButton,
  PanelDrawer,
  Placeholder,
  SearchField,
  ToneCircle,
} from "@/components/painel";
import { useDishCategories, useDishes } from "@/hooks/useDishes";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useTask } from "@/hooks/useTask";
import type { DishChange, Promotion } from "@/services/promotions.service";
import { knowsCategories, matchesDish } from "@/utils/dishes";

type Props = {
  open: boolean;
  promotion: Promotion;
  onClose: () => void;
  onSave: (change: DishChange) => Promise<unknown>;
};

export function PickDishesDrawer({ open, promotion, onClose, onSave }: Props) {
  const desktop = useIsDesktop();
  const { dishes, loading, failed, refresh } = useDishes();
  const { categories } = useDishCategories();
  const { busy, run } = useTask();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [chosen, setChosen] = useState(() =>
    promotion.dishes.map(({ id }) => id),
  );

  const joined = new Set(promotion.dishes.map(({ id }) => id));
  const change: DishChange = {
    added: chosen.filter((id) => !joined.has(id)),
    removed: [...joined].filter((id) => !chosen.includes(id)),
  };
  const changed = change.added.length + change.removed.length > 0;
  const matching = dishes
    .filter(
      (dish) =>
        matchesDish(dish, search, categories) &&
        (!category || String(dish.category) === category),
    )
    .sort((a, b) => Number(joined.has(b.id)) - Number(joined.has(a.id)));

  async function save() {
    const saved = await run(() => onSave(change), {
      done:
        chosen.length === 0
          ? "Promoção sem pratos"
          : `${formatCount(chosen.length, "prato")} na promoção`,
      failed: "Não deu para guardar os pratos",
    });
    if (saved) onClose();
  }

  const countLabel = (verb: string, count: number) =>
    `${verb} ${desktop ? formatCount(count, "prato") : count}`;

  const label = !changed
    ? "Juntar pratos"
    : change.removed.length === 0
      ? countLabel("Juntar", change.added.length)
      : change.added.length === 0
        ? countLabel("Tirar", change.removed.length)
        : "Guardar pratos";

  return (
    <PanelDrawer
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Escolher pratos"
      subtitle={`${promotion.title}, −${formatPercent(promotion.discountPercent)}`}
      actions={
        <>
          <PanelButton variant="outline" onClick={onClose} disabled={busy}>
            Cancelar
          </PanelButton>
          <PanelButton onClick={() => void save()} disabled={busy || !changed}>
            {busy ? "A guardar…" : label}
          </PanelButton>
        </>
      }
    >
      <SearchField
        label="Procurar pratos"
        value={search}
        onChange={setSearch}
        className="w-full shrink-0"
      >
        {knowsCategories(dishes) && categories.length > 0 && (
          <FilterMenu
            label="Filtrar por categoria"
            value={category}
            onChange={setCategory}
            options={[
              { value: "", label: "Todas as categorias" },
              ...categories.map(({ id, name }) => ({
                value: String(id),
                label: name,
              })),
            ]}
          />
        )}
      </SearchField>
      <div className="flex flex-col gap-2" aria-busy={loading}>
        {loading &&
          [0, 1, 2, 3, 4].map((index) => (
            <Placeholder key={index} className="h-16 w-full rounded-20" />
          ))}
        {failed && (
          <div className="flex items-center justify-between gap-3">
            <p className="estilo-corpo text-texto-secundario">
              Não conseguimos carregar os pratos.
            </p>
            <PanelButton variant="subtle" onClick={refresh}>
              Tentar agora
            </PanelButton>
          </div>
        )}
        {!loading && !failed && matching.length === 0 && (
          <p className="estilo-corpo py-4 text-center text-texto-secundario">
            {search.trim()
              ? `Nenhum prato com “${search.trim()}”`
              : "Ainda não há pratos"}
          </p>
        )}
        {matching.map((dish) => (
          <ChoiceRow
            key={dish.id}
            name={dish.name}
            value={formatPrice(dish.price)}
            leading={
              <ToneCircle size={44} tone={dishTone(dish, categories)}>
                <DishPhoto src={dish.image} size={40} />
              </ToneCircle>
            }
            checked={chosen.includes(dish.id)}
            disabled={busy}
            onCheckedChange={(checked) =>
              setChosen((ids) =>
                checked
                  ? [...ids, dish.id]
                  : ids.filter((item) => item !== dish.id),
              )
            }
          />
        ))}
      </div>
    </PanelDrawer>
  );
}
