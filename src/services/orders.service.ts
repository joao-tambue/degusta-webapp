
import { Order } from "@/components/order/types/recent-order";
import { api } from "@/lib/axions";

export async function fetchOrders(): Promise<Order[]> {
  const response = await api.get<Order[]>("/admin/orders/");
  return Array.isArray(response.data) ? response.data : [];
}

// advance e reject só devolvem { detail }
export async function fetchOrder(orderId: string | number): Promise<Order> {
  const response = await api.get<Order>(`/orders/${orderId}/`);
  return response.data;
}

export async function advanceOrder(orderId: string | number): Promise<Order> {
  await api.post(`/admin/order/${orderId}/advance/`);
  return fetchOrder(orderId);
}

export async function rejectOrder(orderId: string | number): Promise<Order> {
  await api.post(`/admin/order/${orderId}/reject/`);
  return fetchOrder(orderId);
}