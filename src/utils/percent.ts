export const percentInput = (text: string): string => {
  const [whole, ...rest] = text.replace(/[^\d,.]/g, "").split(/[,.]/);
  const units = whole.slice(0, 3);
  return rest.length > 0
    ? `${units || "0"},${rest.join("").slice(0, 2)}`
    : units;
};

export const percentText = (value: number | string): string =>
  String(Number(value)).replace(".", ",");

export const parsePercent = (text: string): number =>
  text.trim() ? Number(text.replace(",", ".")) : NaN;
