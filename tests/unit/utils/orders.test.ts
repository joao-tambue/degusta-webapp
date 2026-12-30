import {
  OrderStatus,
  type Order,
} from "@/components/order/types/recent-order";
import {
  cardTime,
  elapsed,
  itemsSummary,
  matchesOrder,
  ongoingSummary,
  orderDate,
  orderLines,
  paymentDetail,
  receiptItems,
} from "@/utils/orders";

const now = new Date(2026, 11, 29, 13, 7).getTime();
const at = (day: number, hour: number, minute: number) =>
  new Date(2026, 11, day, hour, minute).toISOString();

const order = (change: Partial<Order> = {}): Order => ({
  id: 1040,
  status: OrderStatus.Accepted,
  created_at: at(29, 12, 10),
  total: "8000.00",
  delivery_address: "Avenida 4 de Fevereiro 80",
  customer: { name: "Luísa Tomás", phone: "+244922670014" } as Order["customer"],
  items: [
    {
      id: 1,
      product: 4,
      product_name: "Arroz de marisco",
      qty: 2,
      price: "3500.00",
      extras: [{ id: 1, name: "Camarão extra", price: "500.00", qty: 1 }],
    },
  ],
  ...change,
});

describe("datas do pedido", () => {
  it("diz hoje, ontem e o dia", () => {
    expect(orderDate(at(29, 12, 10), now)).toBe("Hoje, 12:10");
    expect(orderDate(at(28, 19, 5), now)).toBe("Ontem, 19:05");
    expect(orderDate(at(12, 9, 0), now)).toBe("12 dez, 09:00");
  });

  it("conta o tempo de espera", () => {
    expect(elapsed(at(29, 13, 7), now)).toBe("agora mesmo");
    expect(elapsed(at(29, 13, 5), now)).toBe("há 2 min");
    expect(elapsed(at(29, 13, 6), now, true)).toBe("há 1 minuto");
    expect(elapsed(at(29, 11, 0), now)).toBe("há 2 h");
  });

  it("mostra a hora nos pedidos entregues", () => {
    expect(cardTime(order({ status: OrderStatus.Delivered }), now)).toBe(
      "12:10",
    );
  });
});

describe("itens e contas", () => {
  it("resume os itens com os extras", () => {
    expect(itemsSummary(order().items)).toBe(
      "2 × Arroz de marisco, com camarão extra",
    );
    expect(receiptItems(order().items)).toEqual([
      { name: "2 × Arroz de marisco", extras: ["+ 2 × Camarão extra"] },
    ]);
  });

  it("multiplica os extras pela quantidade do prato", () => {
    expect(orderLines(order())).toEqual([
      { label: "2 × Arroz de marisco", value: 7000 },
      { label: "+ 2 × Camarão extra", value: 1000 },
    ]);
  });

  it("mostra o desconto quando o total é menor do que a soma", () => {
    expect(orderLines(order({ total: "7200.00" })).at(-1)).toEqual({
      label: "Desconto",
      value: -800,
    });
  });

  it("explica o pagamento", () => {
    expect(paymentDetail("cartao_tpa")).toBe("Cartão TPA, na entrega");
    expect(paymentDetail("multicaixa_express")).toBe("Multicaixa Express");
    expect(paymentDetail(undefined)).toBe("Por indicar");
  });
});

describe("pesquisa e resumo", () => {
  it("encontra por número, nome sem acentos e telefone", () => {
    expect(matchesOrder(order(), "#1040")).toBe(true);
    expect(matchesOrder(order(), "luisa")).toBe(true);
    expect(matchesOrder(order(), "922 670")).toBe(true);
    expect(matchesOrder(order(), "Marcelo")).toBe(false);
  });

  it("deixa de fora os estados sem pedidos", () => {
    const pending = order({ status: OrderStatus.Pending });
    expect(ongoingSummary([pending, order()])).toBe(
      "1 por aceitar, 1 na cozinha",
    );
    expect(ongoingSummary([])).toBe("Nenhum pedido em curso");
  });
});
