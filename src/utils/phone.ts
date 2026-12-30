export function parsePhone(text: string): string {
  const digits = text.replace(/\D/g, "").replace(/^00/, "");
  return digits.length > 9 && digits.startsWith("244")
    ? digits.slice(3)
    : digits;
}

export const formatPhone = (digits: string): string =>
  digits.replace(/(\d{3})(?=\d)/g, "$1 ");
