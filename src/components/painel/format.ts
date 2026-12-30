export const formatNumber = (value: number): string =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function formatPrice(value: number | string): string {
  const cents = Math.round(Math.abs(Number(value) || 0) * 100);
  const units = formatNumber(Math.floor(cents / 100));
  const rest = cents % 100;
  const sign = Number(value) < 0 && cents > 0 ? "−" : "";
  return `${sign}${units}${rest ? `,${String(rest).padStart(2, "0")}` : ""} Kz`;
}

export const formatPercent = (value: number | string): string =>
  `${String(Number(value)).replace(".", ",")}%`;

export const formatCount = (count: number, singular: string): string =>
  `${formatNumber(count)} ${singular}${count === 1 ? "" : "s"}`;

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? words[words.length - 1] : "";
  return `${words[0]?.[0] ?? "?"}${last[0] ?? ""}`.toUpperCase();
}
