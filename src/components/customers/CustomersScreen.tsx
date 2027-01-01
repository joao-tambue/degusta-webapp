"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import {
  FilterMenu,
  FilterPill,
  FilterPills,
  formatCount,
  NoAccess,
  PanelButton,
  PanelHeader,
  SearchField,
  Segment,
  Segments,
} from "@/components/painel";
import { SmsWindow } from "@/components/promotions/SmsWindow";
import { CUSTOMERS_HREF, MORE_HREF } from "@/data/side-bar-data";
import { useCan } from "@/hooks/useCan";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useNow } from "@/hooks/useNow";
import { useOrders } from "@/hooks/useOrders";
import { useSmsGroups } from "@/hooks/useSmsGroups";
import { useUsers } from "@/hooks/useUsers";
import { useViewParam } from "@/hooks/useViewParam";
import { useWindow } from "@/hooks/useWindow";
import { saveCsv } from "@/lib/csv";
import {
  buildCustomers,
  listCustomers,
  newThisWeek,
  type CustomerFilter,
  type CustomerSort,
} from "@/utils/customers";
import { toDay } from "@/utils/days";
import { CustomerDrawer } from "./CustomerDrawer";
import { CustomersView } from "./CustomersView";
import { GroupsView } from "./GroupsView";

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
  const allowed = useCan("CUSTOMERS");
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
  const [view, setView] = useViewParam("grupos", "groups", "customers");
  const sendsSms = useCan("SMS");
  const onGroups = sendsSms && view === "groups";
  const groupList = useSmsGroups(onGroups);
  const sms = useWindow();
  const creating = useWindow();
  const router = useRouter();
  const linked = Number(useSearchParams().get("cliente")) || undefined;
  const opened = useWindow<number>(linked);
  const [filter, setFilter] = useState<CustomerFilter>("all");
  const [sort, setSort] = useState<CustomerSort>("");
  const [search, setSearch] = useState("");
  const [groupSearch, setGroupSearch] = useState("");

  const { users } = list;
  const { orders, loading: loadingOrders } = orderList;
  const withOrders =
    !loadingOrders && !orderList.failed && !orderList.forbidden;
  const customers = useMemo(
    () => buildCustomers(users, withOrders ? orders : undefined),
    [users, orders, withOrders],
  );
  const listed = listCustomers(customers, { filter, sort, search, now });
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

  function clear() {
    setSearch("");
    setFilter("all");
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

  const groupCount = groupList.groups.length;
  const noGroups = !groupList.loading && !groupList.failed && groupCount === 0;

  const searchField = onGroups ? (
    noGroups ? null : (
      <SearchField
        key="grupos"
        label="Nome do grupo"
        value={groupSearch}
        onChange={setGroupSearch}
        className={desktop ? undefined : "h-[60px] w-full"}
      />
    )
  ) : (
    <SearchField
      key="clientes"
      label="Nome ou telefone"
      value={search}
      onChange={setSearch}
      className={desktop ? undefined : "h-[60px] w-full"}
    >
      {withOrders && (
        <FilterMenu
          label="Ordenar"
          value={sort}
          onChange={(value) => setSort(value as CustomerSort)}
          options={sorts}
        />
      )}
    </SearchField>
  );

  const customersSubtitle =
    settled && customers.length > 0
      ? [
          formatCount(customers.length, "cliente"),
          fresh > 0 && `${formatCount(fresh, "novo")} esta semana`,
        ]
          .filter(Boolean)
          .join(", ")
      : undefined;
  const groupsSubtitle =
    groupCount > 0
      ? `${formatCount(groupCount, "grupo")}, para enviares SMS de uma vez`
      : undefined;

  const smsButton = sendsSms && (
    <PanelButton
      variant={desktop && !onGroups ? "dark" : "outline"}
      icon="conversa"
      onClick={() => sms.show()}
    >
      {desktop ? "Enviar SMS" : "SMS"}
    </PanelButton>
  );

  const pills = !onGroups && (
    <FilterPills aria-label="Que clientes ver">
      {filters
        .filter(
          ({ value }) =>
            withOrders || loading || value === "all" || value === "quiet",
        )
        .map(({ value, label }) => (
          <FilterPill
            key={value}
            active={value === filter}
            onClick={() => setFilter(value)}
          >
            {label}
          </FilterPill>
        ))}
    </FilterPills>
  );

  return (
    <Tabs.Root
      value={onGroups ? "groups" : "customers"}
      onValueChange={setView}
      className="flex min-w-0 flex-col gap-4 lg:gap-5"
    >
      <PanelHeader
        title="Clientes"
        subtitle={onGroups ? groupsSubtitle : customersSubtitle}
        back={MORE_HREF}
      >
        {desktop && searchField}
        {desktop && !onGroups && (
          <PanelButton
            variant="outline"
            icon="exportar"
            onClick={exportList}
            disabled={!settled || listed.length === 0}
          >
            Exportar
          </PanelButton>
        )}
        {desktop && smsButton}
        {onGroups && !noGroups && (
          <PanelButton
            variant="dark"
            icon="adicionar"
            onClick={() => creating.show()}
            disabled={groupList.loading || groupList.failed}
          >
            {desktop ? "Novo grupo" : "Novo"}
          </PanelButton>
        )}
      </PanelHeader>
      <div className="flex items-center justify-between gap-3 not-empty:min-h-12 lg:flex-wrap">
        {sendsSms && (
          <Segments aria-label="Clientes e grupos">
            <Segment value="customers">Clientes</Segment>
            <Segment value="groups">Grupos</Segment>
          </Segments>
        )}
        {desktop ? pills : smsButton}
      </div>
      {!desktop && searchField}
      {!desktop && pills}

      <Tabs.Content
        value={onGroups ? "groups" : "customers"}
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-4 outline-none lg:gap-5"
      >
        {onGroups ? (
          <GroupsView
            list={groupList}
            search={groupSearch}
            onClear={() => setGroupSearch("")}
            customers={customers}
            loadingCustomers={loading}
            withOrders={withOrders}
            now={now}
            creating={creating}
          />
        ) : (
          <CustomersView
            key={`${filter}|${sort}|${search}`}
            list={list}
            loading={loading}
            customers={customers}
            listed={listed}
            search={search}
            now={now}
            onClear={clear}
            onOpen={(id) => opened.show(id)}
          />
        )}
      </Tabs.Content>

      <CustomerDrawer
        key={`cliente-${opened.key}`}
        open={opened.open}
        customer={openedCustomer}
        now={now}
        onClose={closeCustomer}
      />
      <SmsWindow
        key={`sms-${sms.key}`}
        open={sms.open}
        onClose={sms.close}
        initialTarget={onGroups ? "group" : undefined}
      />
    </Tabs.Root>
  );
}
