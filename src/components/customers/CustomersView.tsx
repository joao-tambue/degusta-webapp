"use client";

import { useState } from "react";
import {
  CustomerRow,
  DataTable,
  formatCount,
  formatPrice,
  LoadError,
  MobileRow,
  Pager,
  PanelButton,
  PersonAvatar,
  StateMessage,
  toneById,
} from "@/components/painel";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import type { useUsers } from "@/hooks/useUsers";
import { lastOrderText, type Customer } from "@/utils/customers";
import { CustomersListSkeleton } from "./CustomersSkeleton";

const PAGE_SIZE = 7;
const MOBILE_PAGE_SIZE = 30;

type Props = {
  list: ReturnType<typeof useUsers>;
  loading: boolean;
  customers: Customer[];
  listed: Customer[];
  search: string;
  now: number;
  onClear: () => void;
  onOpen: (id: number) => void;
};

export function CustomersView({
  list,
  loading,
  customers,
  listed,
  search,
  now,
  onClear,
  onOpen,
}: Props) {
  const desktop = useIsDesktop();
  const [page, setPage] = useState(0);
  const [visible, setVisible] = useState(MOBILE_PAGE_SIZE);
  const lastPage = Math.max(0, Math.ceil(listed.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);

  if (loading) return <CustomersListSkeleton />;
  if (list.failed) {
    return (
      <LoadError
        icon="perfil"
        tone="mar"
        what="os clientes"
        onRetry={list.refresh}
        busy={list.refreshing}
      />
    );
  }
  if (customers.length === 0) {
    return (
      <StateMessage
        icon="perfil"
        tone="mar"
        title="Ainda não há clientes"
        text="Quem criar conta na app aparece aqui."
        className="pt-6 lg:py-[98px]"
      />
    );
  }
  if (listed.length === 0) {
    return (
      <StateMessage
        icon="pesquisa"
        tone="mar"
        title={
          search.trim()
            ? `Nenhum cliente com “${search.trim()}”`
            : "Nenhum cliente neste grupo"
        }
        text={
          search.trim()
            ? "Confirma se está bem escrito ou procura pelo telefone."
            : "Escolhe outro grupo ou vê todos os clientes."
        }
        className="pt-6 lg:py-[74px]"
      >
        <PanelButton variant="outline" onClick={onClear}>
          {search.trim() ? "Limpar pesquisa" : "Ver todos"}
        </PanelButton>
      </StateMessage>
    );
  }
  if (!desktop) {
    return (
      <>
        <div className="overflow-hidden rounded-28 bg-fundo-superficie">
          {listed.slice(0, visible).map((customer) => (
            <MobileRow
              key={customer.id}
              title={customer.name}
              detail={
                customer.orders
                  ? `${formatCount(customer.orderCount, "pedido")}, ${lastOrderText(customer, now, true)}`
                  : formatCount(customer.orderCount, "pedido")
              }
              leading={
                <PersonAvatar
                  name={customer.name}
                  photo={customer.photo}
                  tone={toneById(customer.id)}
                />
              }
              value={
                customer.spent === undefined
                  ? undefined
                  : formatPrice(customer.spent)
              }
              onOpen={() => onOpen(customer.id)}
              className="last:border-b-0"
            />
          ))}
        </div>
        {listed.length > visible && (
          <PanelButton
            variant="outline"
            className="self-center"
            onClick={() => setVisible((count) => count + MOBILE_PAGE_SIZE)}
          >
            Mostrar mais
          </PanelButton>
        )}
      </>
    );
  }
  return (
    <>
      <DataTable
        className="min-w-[1000px]"
        columns={[
          { label: "Cliente", className: "min-w-0 flex-1" },
          { label: "Telefone", className: "w-[160px]" },
          { label: "Pedidos", className: "w-[130px]" },
          { label: "Último pedido", className: "w-[200px]" },
          { label: "Gasto total", className: "w-[130px] text-right" },
          { className: "w-[100px]" },
        ]}
      >
        {listed
          .slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
          .map((customer) => (
            <CustomerRow
              key={customer.id}
              name={customer.name}
              photo={customer.photo}
              phone={customer.phone}
              orderCount={customer.orderCount}
              lastOrder={lastOrderText(customer, now)}
              spent={customer.spent}
              tone={toneById(customer.id)}
              onView={() => onOpen(customer.id)}
            />
          ))}
      </DataTable>
      <Pager
        page={currentPage}
        pageSize={PAGE_SIZE}
        total={listed.length}
        onPageChange={setPage}
      />
    </>
  );
}
