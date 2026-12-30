"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CustomerRow,
  DataTable,
  FilterMenu,
  FilterPill,
  FilterPills,
  formatCount,
  formatPrice,
  LoadError,
  MobileRow,
  NoAccess,
  Pager,
  PanelButton,
  PanelHeader,
  PersonAvatar,
  SearchField,
  StateMessage,
  toneById,
} from "@/components/painel";
import { SmsWindow } from "@/components/promotions/SmsWindow";
import { CUSTOMERS_HREF, MORE_HREF } from "@/data/side-bar-data";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNow } from "@/hooks/useNow";
import { useOrders } from "@/hooks/useOrders";
import { useUsers } from "@/hooks/useUsers";
import { useWindow } from "@/hooks/useWindow";
import { saveCsv } from "@/lib/csv";
import { useAuthStore } from "@/store/useAuthStore";
import {
  buildCustomers,
  lastOrderText,
  listCustomers,
  newThisWeek,
  type CustomerFilter,
  type CustomerSort,
} from "@/utils/customers";
import { toDay } from "@/utils/days";
import { can } from "@/utils/permissions/rbac";
import { CustomerDrawer } from "./CustomerDrawer";
import { CustomersListSkeleton } from "./CustomersSkeleton";

const PAGE_SIZE = 7;
const MOBILE_PAGE_SIZE = 30;

const filters: { value: CustomerFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Mais ativos" },
  { value: "quiet", label: "Menos ativos" },
  { value: "away", label: "Sem pedir há 30 dias" },
];

const sorts: { value: CustomerSort; label: string }[] = [
  { value: "", label: "Por número de pedidos" },
  { value: "recent", label: "Por último pedido" },
  { value: "spent", label: "Por gasto total" },
  { value: "name", label: "Por nome" },
];

export function CustomersScreen() {
  const allowed = useAuthStore((state) =>
    can(state.user?.role ?? null, "CUSTOMERS"),
  );
  return allowed ? (
    <Customers />
  ) : (
    <NoAccess title="Clientes" area="aos clientes" back={MORE_HREF} />
  );
}

function Customers() {
  const desktop = useIsDesktop();
  const now = useNow();
  const list = useUsers();
  const orderList = useOrders();
  const sms = useWindow();
  const router = useRouter();
  const linked = Number(useSearchParams().get("cliente")) || undefined;
  const opened = useWindow<number>(linked);
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [sort, setSort] = useState<CustomerSort>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [visible, setVisible] = useState(MOBILE_PAGE_SIZE);

  const { users } = list;
  const { orders, loading: loadingOrders } = orderList;
  const withOrders =
    !loadingOrders && !orderList.failed && !orderList.forbidden;
  const customers = useMemo(
    () => buildCustomers(users, withOrders ? orders : undefined),
    [users, orders, withOrders],
  );
  const listed = listCustomers(customers, { filter, sort, search, now });
  const lastPage = Math.max(0, Math.ceil(listed.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const loading = list.loading || loadingOrders;
  const settled = !loading && !list.failed;
  const fresh = newThisWeek(customers, now);

  const openedCustomer =
    customers.find(({ id }) => id === opened.item) ??
    buildCustomers(
      users,
      withOrders ? orders : undefined,
      ({ id }) => id === opened.item,
    )[0];

  function closeCustomer() {
    opened.close();
    if (linked) router.replace(CUSTOMERS_HREF, { scroll: false });
  }

  function restart() {
    setPage(0);
    setVisible(MOBILE_PAGE_SIZE);
  }

  function clear() {
    setSearch("");
    setFilter("all");
    restart();
  }

  const exportList = () =>
    saveCsv("clientes.csv", [
      [
        "Nome",
        "Telefone",
        "Email",
        "Pedidos",
        "Último pedido",
        "Gasto total (Kz)",
        "Cliente desde",
      ],
      ...listed.map((customer) => [
        customer.name,
        customer.phone,
        customer.email,
        customer.orderCount,
        customer.orders?.[0]?.created_at
          ? toDay(customer.orders[0].created_at)
          : "",
        customer.spent,
        toDay(customer.since),
      ]),
    ]);

  if (list.forbidden)
    return <NoAccess title="Clientes" area="aos clientes" back={MORE_HREF} />;

  const searchField = (
    <SearchField
      label="Nome ou telefone"
      value={search}
      onChange={(value) => {
        setSearch(value);
        restart();
      }}
      className={desktop ? undefined : "h-[60px] w-full"}
    >
      {withOrders && (
        <FilterMenu
          label="Ordenar"
          value={sort}
          onChange={(value) => {
            setSort(value as CustomerSort);
            restart();
          }}
          options={sorts}
        />
      )}
    </SearchField>
  );

  function renderList() {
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
          <PanelButton variant="outline" onClick={clear}>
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
                onOpen={() => opened.show(customer.id)}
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
                onView={() => opened.show(customer.id)}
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

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
      <PanelHeader
        title="Clientes"
        subtitle={
          settled && customers.length > 0
            ? [
                formatCount(customers.length, "cliente"),
                fresh > 0 && `${formatCount(fresh, "novo")} esta semana`,
              ]
                .filter(Boolean)
                .join(", ")
            : undefined
        }
        back={MORE_HREF}
      >
        {desktop && (
          <>
            {searchField}
            <PanelButton
              variant="outline"
              icon="exportar"
              onClick={exportList}
              disabled={!settled || listed.length === 0}
            >
              Exportar
            </PanelButton>
          </>
        )}
        <PanelButton
          variant={desktop ? "dark" : "outline"}
          icon="conversa"
          onClick={() => sms.show()}
        >
          {desktop ? "Enviar SMS" : "SMS"}
        </PanelButton>
      </PanelHeader>
      {!desktop && searchField}
      <FilterPills aria-label="Grupos de clientes">
        {filters
          .filter(
            ({ value }) =>
              withOrders || loading || value === "all" || value === "quiet",
          )
          .map(({ value, label }) => (
            <FilterPill
              key={value}
              active={value === filter}
              onClick={() => {
                setFilter(value);
                restart();
              }}
            >
              {label}
            </FilterPill>
          ))}
      </FilterPills>
      {renderList()}
      <CustomerDrawer
        key={`cliente-${opened.key}`}
        open={opened.open}
        customer={openedCustomer}
        now={now}
        onClose={closeCustomer}
      />
      <SmsWindow key={`sms-${sms.key}`} open={sms.open} onClose={sms.close} />
    </div>
  );
}
