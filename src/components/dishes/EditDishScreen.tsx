"use client";

import { useId, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { Product } from "@/components/products/types/product";
import {
  dishTone,
  NoAccess,
  PanelButton,
  PanelHeader,
  RemoveWindow,
  StateMessage,
} from "@/components/painel";
import { DISHES_HREF, MORE_HREF } from "@/data/side-bar-data";
import { useDishCategories, useDishes } from "@/hooks/useDishes";
import { useDishForm } from "@/hooks/useDishForm";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useTask } from "@/hooks/useTask";
import { useAuthStore } from "@/store/useAuthStore";
import { categoryName } from "@/utils/dishes";
import { focusFirstError } from "@/utils/forms";
import { can } from "@/utils/permissions/rbac";
import { DishBanner } from "./DishBanner";
import { EditDishSkeleton } from "./DishesSkeleton";
import { DishExtras } from "./DishExtras";
import { DishFields } from "./DishFields";

export function EditDishScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "PRODUCTS"),
  );
  const { id } = useParams<{ id: string }>();
  const { dishes, loading, failed, refresh, refreshing } = useDishes();
  const [leaving, setLeaving] = useState(false);

  if (!allowed)
    return <NoAccess title="Pratos" area="aos pratos" back={MORE_HREF} />;
  if (loading || leaving) return <EditDishSkeleton />;

  const dish = dishes.find((item) => String(item.id) === id);
  if (dish) {
    return (
      <EditDish key={dish.id} dish={dish} onRemoved={() => setLeaving(true)} />
    );
  }

  return (
    <>
      <PanelHeader title="Pratos" back={DISHES_HREF} backOnDesktop />
      <StateMessage
        icon="produtos"
        title={
          failed
            ? "Não conseguimos carregar o prato"
            : "Este prato já não existe"
        }
        text={
          failed
            ? "Vê se tens internet e tenta outra vez."
            : "Pode ter sido removido por outra pessoa da equipa."
        }
        className="py-8 lg:py-[98px]"
      >
        {failed ? (
          <PanelButton variant="dark" onClick={refresh} disabled={refreshing}>
            Tentar agora
          </PanelButton>
        ) : (
          <PanelButton asChild variant="dark">
            <Link href={DISHES_HREF}>Ver todos os pratos</Link>
          </PanelButton>
        )}
      </StateMessage>
    </>
  );
}

type Props = { dish: Product; onRemoved: () => void };

function EditDish({ dish, onRemoved }: Props) {
  const formId = useId();
  const router = useRouter();
  const desktop = useIsDesktop();
  const { update, remove } = useDishes();
  const { categories } = useDishCategories();
  const form = useDishForm({ dish });
  const { busy, run } = useTask();
  const [removing, setRemoving] = useState(false);

  const category = categoryName(dish, categories);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!form.check()) {
      focusFirstError(event.currentTarget);
      return;
    }
    const saved = await run(
      () =>
        update(dish.id, {
          ...form.changes(),
          ...(form.photo && { image: form.photo }),
        }),
      { done: "Prato guardado", failed: "Não deu para guardar o prato" },
    );
    if (saved) form.saved();
  }

  const actions = (
    <>
      <PanelButton
        variant="outline"
        icon="apagar"
        onClick={() => setRemoving(true)}
        disabled={busy}
      >
        Remover
      </PanelButton>
      <PanelButton type="submit" form={formId} disabled={busy}>
        {busy ? "A guardar…" : desktop ? "Guardar alterações" : "Guardar"}
      </PanelButton>
    </>
  );

  return (
    <div data-sem-navegacao className="flex min-w-0 flex-col gap-4 lg:gap-6">
      <PanelHeader
        title={dish.name}
        subtitle={category ? `Prato da categoria ${category}` : undefined}
        back={DISHES_HREF}
        backOnDesktop
      >
        {desktop && actions}
      </PanelHeader>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <form
          id={formId}
          noValidate
          onSubmit={submit}
          className="flex min-w-0 flex-col gap-5 rounded-28 bg-fundo-superficie p-5"
        >
          <DishBanner
            src={form.preview ?? dish.image}
            tone={dishTone(dish, categories)}
            error={form.errors.photo}
            onPick={form.setPhoto}
            disabled={busy}
          />
          <DishFields
            form={form}
            categories={categories}
            withCategory={dish.category !== undefined}
            shortDescription
            disabled={busy}
          />
        </form>
        <DishExtras dish={dish} />
      </div>
      {!desktop && (
        <div className="flex gap-3 *:min-w-0 *:flex-1 *:basis-0">{actions}</div>
      )}
      <RemoveWindow
        open={removing}
        onClose={() => setRemoving(false)}
        name={dish.name}
        noun="prato"
        text="Deixa de aparecer na app. Não dá para voltar atrás."
        done="Prato removido"
        onRemove={async () => {
          await remove(dish.id);
          onRemoved();
          router.replace(DISHES_HREF);
        }}
      />
    </div>
  );
}
