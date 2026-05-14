/**
 * Converte de YYYY-MM-DD para DD-MM-YYYY (formato esperado pela API)
 */
export function formatDateToApi(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}-${month}-${year}`;
}
