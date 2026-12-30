"use client";

import type { Product } from "@/components/products/types/product";
import {
  ExtraRow,
  PanelButton,
  Placeholder,
  RemoveWindow,
} from "@/components/painel";
import { useDishExtras } from "@/hooks/useDishExtras";
import { useTask } from "@/hooks/useTask";
import { useWindow } from "@/hooks/useWindow";
import type { DishExtra } from "@/services/extras.service";
import { ExtraWindow } from "./ExtraWindow";

export function DishExtras({ dish }: { dish: Product }) {
  const {
    extras,
    loading,
    failed,
    refresh,
    create,
    update,
    setAvailable,
    remove,
  } = useDishExtras(dish.id);
  const { run } = useTask();
  const editing = useWindow<DishExtra>();
  const removing = useWindow<DishExtra>();

  return (
    <section
      aria-labelledby="extras"
      className="flex min-w-0 flex-col gap-3 rounded-28 bg-fundo-superficie p-5"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="extras" className="estilo-titulo-2">
            Extras
          </h2>
          <p className="estilo-corpo mt-1 text-texto-secundario">
            O cliente junta-os ao prato na app.
          </p>
        </div>
        <PanelButton
          variant="dark"
          icon="adicionar"
          onClick={() => editing.show()}
          disabled={loading || failed}
        >
          Novo extra
        </PanelButton>
      </div>

      {loading &&
        [160, 120].map((width) => (
          <div key={width} className="flex h-16 items-center" style={{ width }}>
            <Placeholder className="h-4 w-full" />
          </div>
        ))}
      {failed && (
        <div className="flex min-h-16 items-center justify-between gap-3">
          <p className="estilo-corpo text-texto-secundario">
            Não conseguimos carregar os extras.
          </p>
          <PanelButton variant="subtle" onClick={refresh}>
            Tentar agora
          </PanelButton>
        </div>
      )}
      {!loading && !failed && extras.length === 0 && (
        <p className="estilo-corpo flex min-h-16 items-center text-texto-secundario">
          Este prato ainda não tem extras.
        </p>
      )}
      {extras.map((extra) => (
        <ExtraRow
          key={extra.id}
          name={extra.name}
          price={extra.price}
          image={extra.image}
          available={extra.is_active}
          onAvailableChange={(available) =>
            void run(() => setAvailable(extra.id, available), {
              failed: `Não deu para mudar ${extra.name}`,
            })
          }
          onEdit={() => editing.show(extra)}
          onDelete={() => removing.show(extra)}
        />
      ))}

      <ExtraWindow
        key={editing.key}
        open={editing.open}
        dishName={dish.name}
        extra={editing.item}
        extras={extras}
        onClose={editing.close}
        onSave={(payload) =>
          editing.item ? update(editing.item.id, payload) : create(payload)
        }
      />
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item?.name ?? ""}
        noun="extra"
        text="O cliente deixa de o poder juntar ao prato."
        done="Extra removido"
        onRemove={() => remove(removing.item?.id ?? 0)}
      />
    </section>
  );
}
