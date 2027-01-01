type HttpError = {
  response?: { status?: number; data?: { detail?: unknown } };
} | null;

export const httpStatus = (error: unknown): number | undefined =>
  (error as HttpError)?.response?.status;

export const isRefused = (error: unknown): boolean => httpStatus(error) === 403;

export function errorDetail(error: unknown, fallback: string): string {
  const detail = (error as HttpError)?.response?.data?.detail;
  return typeof detail === "string" && detail.trim() ? detail : fallback;
}

export function rejectedFields(error: unknown): string[] {
  const data = (error as HttpError)?.response?.data;
  return httpStatus(error) === 400 && data && typeof data === "object"
    ? Object.keys(data)
    : [];
}
