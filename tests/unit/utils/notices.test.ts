import type { Order } from "@/components/order/types/recent-order";
import type { Product } from "@/components/products/types/product";
import type { Promotion } from "@/services/promotions.service";
import { useNoticeStore } from "@/store/useNoticeStore";
import {
  deliveredNotices,
  groupNotices,
  newOrderNotices,
  noticeTime,
  promotionNotices,
  serverNotices,
  stockNotices,
} from "@/utils/notices";

const now = new Date(2026, 11, 29, 13, 7).getTime();
const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute);

const order = (id: number, status: string, created: Date) =>
  ({
    id,
    status,
    total: "9800.00",
    created_at: created.toISOString(),
    customer: { name: "Paulo Sebastião", phone: "923111222" },
    delivery_address: "Rua 12",
  }) as Order;

const dish = (id: number, stock: number) =>
  ({ id, name: `Prato ${id}`, stock }) as Product;

const promotion = (id: number, endDay: string | null) =>
  ({ id, title: "Mariscada", endDay, dishes: [] }) as unknown as Promotion;

describe("avisos", () => {
  it("mostra a hora conforme o dia", () => {
    expect(noticeTime(at(29, 12, 10).getTime(), now)).toBe("12:10");
    expect(noticeTime(at(28, 20, 41).getTime(), now)).toBe("Ontem, 20:41");
    expect(noticeTime(at(26, 9).getTime(), now)).toBe("26 dez");
    expect(noticeTime(new Date(2025, 11, 26).getTime(), now)).toBe(
      "26 dez 2025",
    );
  });

  it("avisa só dos pedidos por aceitar", () => {
    const list = newOrderNotices(
      [order(1045, "pending", at(29, 13, 5)), order(1, "accepted", at(29, 9))],
      (key) => key === "pedido:9",
      now,
    );
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      title: "Pedido novo, 1045",
      text: "Paulo Sebastião, 9.800 Kz",
      time: "13:05",
      unread: true,
      href: "/dashboard/orders?pedido=1045",
    });
  });

  it("só dá hora à entrega que o painel viu acontecer", () => {
    const orders = [
      order(1, "delivered", at(29, 11)),
      order(2, "delivered", at(29, 10)),
      order(3, "delivered", at(27, 10)),
    ];
    const list = deliveredNotices(
      orders,
      { "entregue:1": at(29, 12, 2).getTime() },
      now,
    );
    expect(list.map(({ title, time }) => [title, time])).toEqual([
      ["Pedido 1 entregue", "12:02"],
      ["Pedido 2 entregue", ""],
    ]);
  });

  it("usa a hora de entrega que o servidor guardou", () => {
    const delivered = {
      ...order(1, "delivered", at(28, 23, 50)),
      delivered_at: at(29, 0, 20).toISOString(),
    };
    expect(
      deliveredNotices(
        [delivered],
        { "entregue:1": at(29, 0, 25).getTime() },
        now,
      ),
    ).toMatchObject([{ title: "Pedido 1 entregue", time: "00:20" }]);
  });

  it("usa a hora a que o servidor viu faltar stock", () => {
    const since = at(29, 11, 30);
    const list = stockNotices(
      [
        { ...dish(1, 3), stock_alert_at: since.toISOString() },
        { ...dish(2, 3), stock_alert_at: null },
      ],
      { "stock:1:pouco": at(29, 12).getTime() },
      (key) => key === "stock:2:0",
      now,
    );
    expect(list.map(({ key, time, unread }) => [key, time, unread])).toEqual([
      [`stock:1:${since.getTime() / 1000}`, "11:30", true],
      ["stock:2:0", "", false],
    ]);
  });

  it("distingue pouco stock de esgotado", () => {
    const list = stockNotices(
      [dish(1, 0), dish(2, 1), dish(3, 5), dish(4, 6)],
      {},
      () => false,
      now,
    );
    expect(list.map(({ title, text }) => `${title}: ${text}`)).toEqual([
      "Prato 1 esgotou: Já não há em stock",
      "Prato 2 quase a acabar: Resta 1 em stock",
      "Prato 3 quase a acabar: Restam 5 em stock",
    ]);
  });

  it("avisa das promoções que acabaram há pouco", () => {
    const list = promotionNotices(
      [
        promotion(1, "2026-12-25"),
        promotion(2, "2026-12-29"),
        promotion(3, "2026-11-01"),
        promotion(4, null),
        promotion(5, "2026-12-28"),
      ],
      now,
    );
    expect(list.map(({ key, time }) => [key, time])).toEqual([
      ["promocao:1", "26 dez"],
      ["promocao:5", "Hoje"],
    ]);
  });

  it("separa hoje de antes, do mais novo para o mais antigo", () => {
    const list = serverNotices(
      [at(27, 9), at(29, 9), at(29, 12)].map((date, id) => ({
        id,
        title: "Nova avaliação",
        content: "",
        is_read: false,
        created_at: date.toISOString(),
      })),
      now,
    );
    expect(list[0].icon).toBe("estrela");
    expect(list[0].href).toBe("/dashboard/produtos?vista=avaliacoes");
    expect(
      groupNotices(list, now).map(({ title, items }) => [
        title,
        items.map(({ serverId }) => serverId),
      ]),
    ).toEqual([
      ["Hoje", [2, 1]],
      ["Antes", [0]],
    ]);
  });
});

describe("memória dos avisos", () => {
  const store = () => useNoticeStore.getState();
  beforeEach(() => useNoticeStore.setState({ noticedAt: {}, readBy: {} }));

  it("guarda o que cada pessoa leu", () => {
    store().markRead(["pedido:1"], 1);
    store().markRead(["pedido:1"], 1);
    store().markRead(["pedido:1"], 2);
    expect(store().readBy).toEqual({ "pedido:1": [1, 2] });
  });

  it("larga o que o servidor já guardou, sem mexer nas outras pessoas", () => {
    store().markRead(["pedido:1", "pedido:2"], 1);
    store().markRead(["pedido:1"], 2);
    store().forget(["pedido:1", "pedido:2"], 1);
    expect(store().readBy).toEqual({ "pedido:1": [2] });
  });

  it("volta a avisar quando o stock falta outra vez", () => {
    store().keepOnly("stock:", ["stock:7:pouco"], 100);
    store().keepOnly("stock:", ["stock:7:pouco"], 200);
    store().markRead(["stock:7:pouco", "pedido:1"], 1);
    expect(store().noticedAt).toEqual({ "stock:7:pouco": 100 });
    store().keepOnly("stock:", [], 300);
    expect(store().noticedAt).toEqual({});
    expect(store().readBy).toEqual({ "pedido:1": [1] });
  });

  it("esquece as entregas antigas", () => {
    const day = 86_400_000;
    store().log("entregue:1", day);
    store().log("entregue:2", 4 * day);
    expect(store().noticedAt).toEqual({ "entregue:2": 4 * day });
  });
});
