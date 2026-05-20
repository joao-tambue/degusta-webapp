import toast, { type ToastOptions } from "react-hot-toast";
import { getErrorMessage } from "@/utils/get-error-message";

const defaultToastOptions: ToastOptions = {
  duration: 5000,
  position: "top-right",
};

export const notify = {
  success: (message: string, options?: ToastOptions) =>
    toast.success(message, { ...defaultToastOptions, ...options }),

  error: (messageOrError: string | unknown, options?: ToastOptions) => {
    const message =
      typeof messageOrError === "string"
        ? messageOrError
        : getErrorMessage(messageOrError);

    return toast.error(message, { ...defaultToastOptions, ...options });
  },

  warning: (message: string, options?: ToastOptions) =>
    toast(message, {
      icon: "⚠️",
      style: { background: "#f97316", color: "#fff" },
      ...defaultToastOptions,
      ...options,
    }),

  info: (message: string, options?: ToastOptions) =>
    toast(message, {
      icon: "ℹ️",
      style: { background: "#0284c7", color: "#fff" },
      ...defaultToastOptions,
      ...options,
    }),

  loading: (message: string, options?: ToastOptions) =>
    toast.loading(message, { ...defaultToastOptions, ...options }),

  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string | ((error: unknown) => string);
    },
    options?: ToastOptions,
  ) => toast.promise(promise, messages, { ...defaultToastOptions, ...options }),

  dismiss: (id?: string | number) =>
    toast.dismiss(typeof id === "number" ? String(id) : id),
};
