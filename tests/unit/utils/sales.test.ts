import type { Order } from "@/components/order/types/recent-order";
import { toCsv } from "@/lib/csv";
import type { PanelUser } from "@/services/users.service";
import {
  buildCustomers,
  lastOrderText,
  listCustomers,
  newThisWeek,
  recentAddresses,
} from "@/utils/customers";
import {
  accessText,
  openAreas,
  permissionIds,
  roleLabel,
} from "@/utils/permissions/roles";
import {
  bestDayText,
  dayBars,
  hourBars,
  monthDays,
  newCustomers,
  periodSlice,
  quarterRows,
  salesFigures,
  sourceRows,
  weekBars,
  weekRows,
  yearMonths,
} from "@/utils/sales";

const at = (month: number, day: number, hour = 12, year = 2026) =>
  new Date(year, month - 1, day, hour).toISOString();
const now = new Date(2026, 11, 29, 13, 7).getTime();

let nextId = 1;
const order = (
  created_at: string,
  status = "delivered",
  total = "1000.00",
  customer = 1,
  delivery_address = "Rua A",
) =>
  ({
    id: nextId++,
    created_at,
    status,
    total,
    delivery_address,
    customer: { id: customer, name: "Ana", phone: "923456789" },
    items: [],
  }) as unknown as Order;

const user = (id: number, extra: Partial<PanelUser> = {}): PanelUser => ({
  id,
  name: `Pessoa ${id}`,
  email: `p${id}@exemplo.com`,
  phone: `92300000${id}`,
  cargo: null,
  role: null,
  is_active: true,
  is_staff: false,
  data_joined: at(3, 1),
  orders_count: 0,
  ...extra,
});

describe("vendas por período", () => {
  const orders = [
    order(at(12, 29, 10), "pending", "9000.00"),
    order(at(12, 29, 11), "on_the_way", "2000.00"),
    order(at(12, 28), "delivered", "4000.00"),
    order(at(12, 23), "canceled", "7000.00"),
    order(at(12, 22), "delivered", "5000.00"),
    order(at(11, 30), "delivered", "3000.00"),
    order(at(12, 29, 12, 2025), "delivered", "8000.00"),
  ];

  it("compara a semana com a semana passada", () => {
    const slice = periodSlice("week", now);
    const figures = salesFigures(orders, slice);
    expect(slice.subtitle).toBe("23 a 29 de dezembro");
    expect(figures.sales).toEqual({
      value: "6.000 Kz",
      note: "+20% do que na semana passada",
    });
    expect(figures.orders).toEqual({
      value: "4",
      note: "+3 do que na semana passada",
    });
    expect(figures.completed).toEqual({
      value: "67%",
      note: "1 rejeitado ou cancelado",
    });
  });

  it("compara o mês, o ano e o dia com o anterior", () => {
    expect(salesFigures(orders, periodSlice("month", now)).orders.note).toBe(
      "+4 do que em novembro",
    );
    expect(salesFigures(orders, periodSlice("year", now)).sales.note).toBe(
      "+75% do que em 2025",
    );
    expect(salesFigures(orders, periodSlice("day", now)).sales.note).toBe(
      "−50% do que ontem",
    );
  });

  it("em janeiro compara com dezembro do ano anterior", () => {
    const slice = periodSlice("month", new Date(2027, 0, 1, 9).getTime());
    expect(slice.subtitle).toBe("1 de janeiro");
    expect(slice.before).toBe("em dezembro");
    expect(salesFigures(orders, slice)).toMatchObject({
      sales: { value: "0 Kz", note: "−100% do que em dezembro" },
      completed: { value: "–", note: "Ainda sem pedidos fechados" },
    });
  });

  it("não inventa percentagens quando não havia nada antes", () => {
    const figures = salesFigures([], periodSlice("week", now));
    expect(figures.sales.note).toBe("Sem vendas na semana passada");
    expect(figures.orders.note).toBe("Sem pedidos na semana passada");
    expect(newCustomers([at(12, 2)], periodSlice("month", now))).toEqual({
      value: "1",
      note: "Nenhum em novembro",
    });
  });

  it("conta os clientes novos", () => {
    const joined = [at(12, 2), at(12, 9), at(11, 4)];
    expect(newCustomers(joined, periodSlice("month", now))).toEqual({
      value: "2",
      note: "+1 do que em novembro",
    });
  });
});

describe("gráficos de vendas", () => {
  it("separa a semana por dia e acaba em hoje", () => {
    const bars = weekBars(
      [order(at(12, 28)), order(at(12, 28)), order(at(12, 29))],
      periodSlice("week", now),
      false,
    );
    expect(bars.map(({ label }) => label)).toEqual([
      "Qua 23",
      "Qui 24",
      "Sex 25",
      "Sáb 26",
      "Dom 27",
      "Seg 28",
      "Hoje",
    ]);
    expect(bars.map(({ value }) => value)).toEqual([0, 0, 0, 0, 0, 2, 1]);
  });

  it("começa nas 10h, ou antes se já houve pedidos", () => {
    expect(hourBars([order(at(12, 29, 12))], false)[0].name).toBe("10h");
    expect(hourBars([order(at(12, 29, 7))], false)[0].name).toBe("7h");
  });

  it("diz o melhor dia e marca só os valores que interessam", () => {
    const counts = monthDays(
      [order(at(12, 28)), order(at(12, 28)), order(at(12, 29))],
      now,
    );
    expect(counts).toHaveLength(29);
    expect(bestDayText(counts, now, false)).toBe(
      "O melhor dia foi segunda-feira, 28, com 2 pedidos",
    );
    expect(bestDayText(counts, now, true)).toBe(
      "Melhor dia: segunda, 28, com 2",
    );
    expect(bestDayText([0], now, false)).toBe("Ainda sem pedidos em dezembro");
    const bars = dayBars(counts, false);
    expect(
      bars.filter(({ featured }) => featured).map(({ name }) => name),
    ).toEqual(["Dia 28", "Dia 29"]);
    expect(bars.flatMap(({ label }) => label ?? [])).toEqual([
      "1",
      "5",
      "10",
      "15",
      "20",
      "25",
      "29",
    ]);
  });

  it("não encavalita os números dos últimos dias", () => {
    const labels = dayBars(Array(26).fill(1), true).flatMap(
      ({ label }) => label ?? [],
    );
    expect(labels).toEqual(["1", "5", "10", "15", "20", "26"]);
  });

  it("soma por semana e por trimestre", () => {
    const rows = weekRows(Array(29).fill(2));
    expect(rows.map(({ name, value }) => `${name}: ${value}`)).toEqual([
      "1 a 7: 14",
      "8 a 14: 14",
      "15 a 21: 14",
      "22 a 28: 14",
      "29, hoje: 2",
    ]);
    const months = yearMonths(
      [order(at(1, 5)), order(at(12, 5)), order(at(12, 5, 12, 2025))],
      now,
    );
    expect(quarterRows(months, now).map(({ amount }) => amount)).toEqual([
      1, 0, 0, 1,
    ]);
  });

  it("junta as origens desconhecidas em Outro, no fim", () => {
    const rows = sourceRows([
      { source: "other", total: 6 },
      { source: "tiktok", total: 1 },
      { source: "instagram", total: 2 },
      { source: "radio", total: 1 },
    ]);
    expect(rows.map(({ name, value }) => `${name} ${value}`)).toEqual([
      "Instagram 20%",
      "TikTok 10%",
      "Outro 70%",
    ]);
    expect(sourceRows([{ source: "tiktok", total: 0 }])).toEqual([]);
  });
});

describe("clientes", () => {
  const users = [
    user(1, { name: "Ana Manuel" }),
    user(2, { name: "José Kiala", data_joined: at(12, 27) }),
    user(3, { name: "Nova Conta" }),
    user(4, { role: "ADMIN" }),
    user(5, { is_staff: true }),
  ];
  const orders = [
    order(at(12, 29, 12), "accepted", "2000.00", 1, "Rua B"),
    order(at(12, 10), "delivered", "1000.00", 1, "Rua A"),
    order(at(12, 9), "delivered", "3000.00", 1, "Rua A"),
    order(at(12, 8), "rejected", "9000.00", 1, "Rua C"),
    order(at(10, 1), "delivered", "500.00", 2, "Rua D"),
  ];
  const customers = buildCustomers(users, orders);
  const names = (
    filter: "all" | "active" | "quiet" | "away",
    search = "",
    sort: "" | "recent" | "spent" | "name" = "",
  ) =>
    listCustomers(customers, { filter, search, sort, now }).map(
      ({ name }) => name,
    );

  it("deixa a equipa de fora e só soma o que foi vendido", () => {
    expect(customers).toHaveLength(3);
    expect(customers[0]).toMatchObject({
      orderCount: 4,
      spent: 4000,
      average: 2000,
    });
    expect(recentAddresses(customers[0])).toEqual(["Rua B", "Rua A"]);
    expect(newThisWeek(customers, now)).toBe(1);
  });

  it("escreve o último pedido", () => {
    expect(lastOrderText(customers[0], now)).toBe("Hoje, 12:00");
    expect(lastOrderText(customers[0], now, true)).toBe("hoje às 12:00");
    expect(lastOrderText(customers[1], now)).toBe("1 de outubro");
    expect(lastOrderText(customers[2], now)).toBe("Ainda não pediu");
  });

  it("filtra, ordena e procura", () => {
    expect(names("all")).toEqual(["Ana Manuel", "José Kiala", "Nova Conta"]);
    expect(names("active")).toEqual(["Ana Manuel"]);
    expect(names("away")).toEqual(["José Kiala", "Nova Conta"]);
    expect(names("quiet")[0]).toBe("Nova Conta");
    expect(names("all", "jose")).toEqual(["José Kiala"]);
    expect(names("all", "923 000 003")).toEqual(["Nova Conta"]);
    expect(names("all", "x9")).toEqual([]);
  });

  it("sem pedidos usa a contagem do servidor", () => {
    const [first] = buildCustomers([user(1, { orders_count: 7 })]);
    expect(first).toMatchObject({ orderCount: 7 });
    expect(first.spent).toBeUndefined();
    expect(lastOrderText(first, now)).toBe("–");
  });
});

describe("funções", () => {
  const permissions = [
    "view_daily_stats",
    "view_orders",
    "manage_products",
    "manage_categories",
    "export_data",
    "view_tickets",
    "manage_tickets",
    "view_reviews",
    "permissao_nova",
    "view_users",
  ].map((codename, index) => ({
    id: index + 1,
    codename,
    name: codename,
    description: "",
  }));
  const role = (name: string, ...codenames: string[]) => ({
    id: 9,
    name,
    permissions: permissions.filter(({ codename }) =>
      codenames.includes(codename),
    ),
  });
  const saved = (ids: number[]) =>
    permissions
      .filter(({ id }) => ids.includes(id))
      .map(({ codename }) => codename);

  it("dá nomes legíveis", () => {
    expect(roleLabel("SUPERADMIN")).toBe("Acesso total");
    expect(roleLabel("ENTREGAS")).toBe("Entregas");
    expect(roleLabel("Caixa Noite")).toBe("Caixa Noite");
  });

  it("diz a que áreas dá acesso", () => {
    expect(accessText(role("SUPERADMIN"))).toBe("Todas as áreas");
    expect(accessText(role("X", "view_daily_stats", "view_tickets"))).toBe(
      "Início, Vendas, Cozinha",
    );
    expect(accessText(role("X"))).toBe("Ainda sem áreas");
  });

  it("guarda o que já existia e só mexe nas áreas alteradas", () => {
    const current = role(
      "X",
      "manage_products",
      "export_data",
      "view_tickets",
      "permissao_nova",
    );
    expect(openAreas(current)).toEqual(["Pratos", "Cozinha"]);
    expect(
      saved(permissionIds(permissions, ["Pratos", "Cozinha"], current)),
    ).toEqual([
      "manage_products",
      "export_data",
      "view_tickets",
      "permissao_nova",
    ]);
    expect(saved(permissionIds(permissions, ["Cozinha"], current))).toEqual([
      "view_tickets",
      "permissao_nova",
    ]);
  });

  it("dá as avaliações a quem gere os pratos", () => {
    expect(saved(permissionIds(permissions, ["Pratos"]))).toEqual([
      "manage_products",
      "manage_categories",
      "export_data",
      "view_reviews",
    ]);
  });

  it("não tira uma permissão que outra área ainda usa", () => {
    const current = role("X", "view_daily_stats", "view_orders", "view_users");
    expect(saved(permissionIds(permissions, ["Clientes"], current))).toEqual([
      "view_orders",
      "view_users",
    ]);
  });
});

describe("exportar", () => {
  it("protege o ficheiro de fórmulas e aspas", () => {
    expect(
      toCsv([
        ["Nome", 2],
        ['=1+1 "x"', null],
      ]),
    ).toBe('\uFEFF"Nome";"2"\r\n"\'=1+1 ""x""";""');
  });
});
