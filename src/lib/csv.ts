type Cell = string | number | null | undefined;

function cell(value: Cell): string {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const toCsv = (rows: Cell[][]): string =>
  `\uFEFF${rows.map((row) => row.map(cell).join(";")).join("\r\n")}`;

export function saveCsv(filename: string, rows: Cell[][]) {
  const url = URL.createObjectURL(
    new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
