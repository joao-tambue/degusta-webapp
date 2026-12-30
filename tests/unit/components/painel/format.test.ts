import {
  formatCount,
  formatPercent,
  formatPrice,
  initials,
} from "@/components/painel/format";

describe("formatos do painel", () => {
  it.each([
    [6500, "6.500 Kz"],
    ["6500.00", "6.500 Kz"],
    ["12500.50", "12.500,50 Kz"],
    [1250000, "1.250.000 Kz"],
    [0, "0 Kz"],
    ["", "0 Kz"],
  ])("escreve o preço %p", (value, expected) => {
    expect(formatPrice(value)).toBe(expected);
  });

  it("escreve percentagens sem zeros a mais", () => {
    expect(formatPercent("10.00")).toBe("10%");
    expect(formatPercent(12.5)).toBe("12,5%");
  });

  it("só usa o singular para um", () => {
    expect(formatCount(1, "pedido")).toBe("1 pedido");
    expect(formatCount(0, "pedido")).toBe("0 pedidos");
    expect(formatCount(3, "pedido")).toBe("3 pedidos");
  });

  it("tira as iniciais do primeiro e do último nome", () => {
    expect(initials("Carla Maria Neto")).toBe("CN");
    expect(initials("zé")).toBe("Z");
    expect(initials("  ")).toBe("?");
  });
});
