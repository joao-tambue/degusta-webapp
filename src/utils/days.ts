const longMonths = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const pad = (value: number) => String(value).padStart(2, "0");

export type Day = string;

export const toDay = (value: string | number | Date): Day => {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export function parseDay(value?: string | null): Day | null {
  const text = value ?? "";
  const reversed = /^(\d{2})-(\d{2})-(\d{4})/.exec(text);
  if (reversed) return `${reversed[3]}-${reversed[2]}-${reversed[1]}`;
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : null;
}

const parts = (day: Day) => day.split("-").map(Number);

export const monthName = (month: number): string => longMonths[month];

export function monthYear(day: Day): string {
  const [year, month] = parts(day);
  return `${longMonths[month - 1]} de ${year}`;
}

export function shortDay(day: Day): string {
  const [year, month, date] = parts(day);
  return `${date} ${longMonths[month - 1].slice(0, 3)} ${year}`;
}

const FAR_AWAY = 330 * 86_400_000;

export function longDay(day: Day, now: number): string {
  const [year, month, date] = parts(day);
  const text = `${date} de ${longMonths[month - 1]}`;
  const distance = Math.abs(new Date(year, month - 1, date).getTime() - now);
  return distance > FAR_AWAY ? `${text} de ${year}` : text;
}

export function dayRange(
  start: Day | null,
  end: Day | null,
  now: number,
): string {
  if (!end) return "Falta a data de fim";
  if (!start) return `Até ${longDay(end, now)}`;
  if (start === end) return longDay(end, now);
  const [startYear, startMonth, startDate] = parts(start);
  const [endYear, endMonth] = parts(end);
  return startYear === endYear && startMonth === endMonth
    ? `${startDate} a ${longDay(end, now)}`
    : `${longDay(start, now)} a ${longDay(end, now)}`;
}

export function endOfDay(day: Day): string {
  const [year, month, date] = parts(day);
  return new Date(year, month - 1, date, 23, 59).toISOString();
}
