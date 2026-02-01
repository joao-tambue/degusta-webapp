import api from "@/services/api";
import { Order } from "@/types/recent-order";

export async function fetchOrders(): Promise<Order[]> {
  const response = await api.get<Order[]>("/admin/orders/");
  return Array.isArray(response.data) ? response.data : [];
}