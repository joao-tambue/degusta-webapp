import type { Customer } from "@/types/interfaces";

export const statusColors: Record<Customer["status"], string> = {
  Pending: "text-red-500",
  Shipping: "text-blue-500",
  Refund: "text-yellow-500",
  Completed: "text-green-500",
};