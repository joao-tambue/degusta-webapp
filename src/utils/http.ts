type HttpError = {
  response?: { status?: number; data?: { detail?: unknown } };
} | null;

export const httpStatus = (error: unknown): number | undefined =>
  (error as HttpError)?.response?.status;

export function errorDetail(error: unknown, fallback: string): string {
  const detail = (error as HttpError)?.response?.data?.detail;
  return typeof detail === "string" && detail.trim() ? detail : fallback;
}
