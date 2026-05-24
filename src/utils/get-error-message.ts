import axios from "axios";

export function getErrorMessage(
  error: unknown,
  fallback = "Ocorreu um erro. Tente novamente.",
): string {
  if (!error) return fallback;

  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    const message = error.message?.trim();
    if (message) return message;
  }

  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data as any;
    const detail = responseData?.detail ?? responseData?.message;

    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }

    if (typeof responseData === "string" && responseData.trim()) {
      return responseData;
    }

    if (typeof error.message === "string" && error.message.trim()) {
      return error.message;
    }
  }

  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;
    const message =
      typeof record.message === "string"
        ? record.message
        : typeof record.detail === "string"
        ? record.detail
        : undefined;

    if (message?.trim()) {
      return message;
    }
  }

  return fallback;
}
