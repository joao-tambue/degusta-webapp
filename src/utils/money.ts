import { formatPrice } from "@/components/painel/format";

export function moneyInput(text: string): string {
  const [whole, ...rest] = text.replace(/[^\d,]/g, "").split(",");
  const units = whole
    .replace(/^0+(?=\d)/, "")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return rest.length > 0
    ? `${units || "0"},${rest.join("").slice(0, 2)}`
    : units;
}

export const moneyText = (value: number | string): string =>
  formatPrice(value).replace(" Kz", "");

export function parseMoney(text: string): number {
  if (!text.trim()) return NaN;
  return Number(text.replace(/\./g, "").replace(",", "."));
}
