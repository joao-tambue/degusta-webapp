export const plain = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const lowerFirst = (text: string): string =>
  text.charAt(0).toLowerCase() + text.slice(1);

export const compareNames = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, "pt");
