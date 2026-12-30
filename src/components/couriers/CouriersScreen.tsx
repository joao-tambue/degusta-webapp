"use client";

import type { Motoboy } from "@/components/motoboy/types/motoboy";
import {
  CourierRow,
  DataTable,
  formatCount,
  LoadError,
  MobileRow,
  NoAccess,
  PanelButton,
  PanelHeader,
  PersonAvatar,
  RemoveWindow,
  StateMessage,
  toneById,
} from "@/components/painel";
import { MORE_HREF } from "@/data/side-bar-data";
import { useCouriers } from "@/hooks/useCouriers";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useOrders } from "@/hooks/useOrders";
import { useWindow } from "@/hooks/useWindow";
import { useAuthStore } from "@/store/useAuthStore";
import { inStage } from "@/utils/orders";
import { can } from "@/utils/permissions/rbac";
import { formatPhone, parsePhone } from "@/utils/phone";
import { compareNames } from "@/utils/text";
import { CourierFormWindow } from "./CourierFormWindow";
import { CouriersListSkeleton } from "./CouriersSkeleton";

export function CouriersScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "MOTOBOYS"),
  );
  return allowed ? (
    <Couriers />
  ) : (
    <NoAccess title="Estafetas" area="aos estafetas" back={MORE_HREF} />
  );
}

function Couriers() {
  const desktop = useIsDesktop();
  const list = useCouriers();
  const { orders } = useOrders();
  const editing = useWindow<Motoboy>();
  const removing = useWindow<Motoboy>();

  const onTheWay = orders.filter((order) => inStage(order, "on_the_way"));
  const rows = list.couriers
    .map((courier) => ({
      courier,
      phone: formatPhone(parsePhone(courier.phone_number)),
      tone: toneById(Number(courier.id)),
      load: onTheWay.filter(
        ({ assigned_courier }) =>
          String(assigned_courier) === String(courier.id),
      ).length,
    }))
    .sort((a, b) => b.load - a.load || compareNames(a.courier, b.courier));
  const outside = rows.filter(({ load }) => load > 0).length;
  const settled = !list.loading && !list.failed;
  const empty = settled && rows.length === 0;

  if (list.forbidden)
    return <NoAccess title="Estafetas" area="aos estafetas" back={MORE_HREF} />;

  function renderList() {
    if (list.loading) return <CouriersListSkeleton />;
    if (list.failed && rows.length === 0) {
      return (
        <LoadError
          icon="estafeta"
          tone="mar"
          what="os estafetas"
          onRetry={list.refresh}
          busy={list.refreshing}
        />
      );
    }
    if (rows.length === 0) {
      return (
        <StateMessage
          icon="estafeta"
          tone="mar"
          title="Ainda não há estafetas"
          text="Cria o primeiro para lhe poderes entregar pedidos."
          className="pt-6 lg:py-[98px]"
        >
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editing.show()}
          >
            Novo estafeta
          </PanelButton>
        </StateMessage>
      );
    }
    if (!desktop) {
      return (
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {rows.map(({ courier, phone, tone, load }) => (
            <MobileRow
              key={courier.id}
              title={courier.name}
              detail={`${phone}, ${courier.license_plate}`}
              leading={<PersonAvatar name={courier.name} tone={tone} />}
              tag={
                load > 0
                  ? {
                      text: `${formatCount(load, "pedido")} na rua`,
                      tone: "info",
                    }
                  : undefined
              }
              onOpen={() => editing.show(courier)}
              className="last:border-b-0"
            />
          ))}
        </div>
      );
    }
    return (
      <DataTable
        className="min-w-[960px]"
        columns={[
          { label: "Nome", className: "min-w-0 flex-1" },
          { label: "Telefone", className: "w-[180px]" },
          { label: "Matrícula", className: "w-[180px]" },
          { label: "Agora", className: "w-[200px]" },
          { className: "w-[120px]" },
        ]}
      >
        {rows.map(({ courier, phone, tone, load }) => (
          <CourierRow
            key={courier.id}
            name={courier.name}
            phone={phone}
            plate={courier.license_plate}
            activeOrders={load}
            tone={tone}
            onEdit={() => editing.show(courier)}
            onDelete={() => removing.show(courier)}
          />
        ))}
      </DataTable>
    );
  }

  return (
    <>
      <PanelHeader
        title="Estafetas"
        subtitle={
          settled && !empty
            ? `${formatCount(rows.length, "estafeta")}, ${outside || "nenhum"} na rua`
            : undefined
        }
        back={MORE_HREF}
      >
        {!empty && (
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => editing.show()}
          >
            {desktop ? "Novo estafeta" : "Novo"}
          </PanelButton>
        )}
      </PanelHeader>
      {renderList()}
      <CourierFormWindow
        key={editing.key}
        open={editing.open}
        courier={editing.item}
        onClose={editing.close}
        onSave={(payload) =>
          editing.item
            ? list.update(editing.item.id, payload)
            : list.create(payload)
        }
        onRemove={(courier) => {
          editing.close();
          removing.show(courier);
        }}
      />
      <RemoveWindow
        open={removing.open}
        onClose={removing.close}
        name={removing.item?.name ?? ""}
        noun="estafeta"
        text="Deixa de aparecer na lista de quem pode levar pedidos."
        done="Estafeta removido"
        onRemove={() => list.remove(removing.item?.id ?? "")}
      />
    </>
  );
}
