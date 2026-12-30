import { dayRange, endOfDay, longDay, parseDay, shortDay } from "@/utils/days";
import { imageProblem } from "@/utils/images";
import { moneyInput, moneyText, parseMoney } from "@/utils/money";
import { parsePercent, percentInput } from "@/utils/percent";

const now = new Date(2026, 11, 29, 13).getTime();

describe("datas", () => {
  it("lê os dois formatos do servidor", () => {
    expect(parseDay("04-01-2027")).toBe("2027-01-04");
    expect(parseDay("2027-01-04T10:00:00Z")).toBe("2027-01-04");
    expect(parseDay(null)).toBeNull();
  });

  it("escreve os intervalos como no desenho", () => {
    expect(dayRange("2026-12-27", "2027-01-04", now)).toBe(
      "27 de dezembro a 4 de janeiro",
    );
    expect(dayRange("2026-12-29", "2026-12-29", now)).toBe("29 de dezembro");
    expect(dayRange("2026-12-20", "2026-12-25", now)).toBe(
      "20 a 25 de dezembro",
    );
    expect(dayRange("2026-12-20", null, now)).toBe("Falta a data de fim");
  });

  it("só diz o ano quando está longe", () => {
    expect(longDay("2027-03-31", now)).toBe("31 de março");
    expect(longDay("2028-03-31", now)).toBe("31 de março de 2028");
    expect(shortDay("2027-01-03")).toBe("3 jan 2027");
  });

  it("acaba o dia às 23:59", () => {
    expect(new Date(endOfDay("2027-03-31"))).toEqual(
      new Date(2027, 2, 31, 23, 59),
    );
  });
});

describe("valores", () => {
  it("separa os milhares enquanto se escreve", () => {
    expect(moneyInput("6800")).toBe("6.800");
    expect(moneyInput("6.8005")).toBe("68.005");
    expect(moneyInput("1200,505")).toBe("1.200,50");
    expect(moneyInput("abc")).toBe("");
    expect(moneyText("7200.00")).toBe("7.200");
  });

  it("lê o que foi escrito", () => {
    expect(parseMoney("1.200,50")).toBe(1200.5);
    expect(parseMoney("")).toBeNaN();
    expect(parsePercent("7,5")).toBe(7.5);
    expect(percentInput("12.555%")).toBe("12,55");
  });
});

describe("fotografias", () => {
  const file = (size: number, type = "image/jpeg") => {
    const image = new File(["x"], "a.jpg", { type });
    Object.defineProperty(image, "size", { value: size });
    return image;
  };

  it("recusa as pesadas e as que não são imagens", () => {
    expect(imageProblem(null)).toBeUndefined();
    expect(imageProblem(file(1024))).toBeUndefined();
    expect(imageProblem(file(8 * 1024 * 1024))).toEqual({
      title: "A fotografia tem 8 MB",
      hint: "Escolhe outra com menos de 5 MB.",
    });
    expect(imageProblem(file(1024, "application/pdf"))?.title).toBe(
      "Este ficheiro não dá",
    );
  });
});
