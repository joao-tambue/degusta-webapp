
import { Order } from "@/components/order/types/recent-order";
import { api } from "@/lib/axions";

export async function fetchOrders(): Promise<Order[]> {
  const response = await api.get<Order[]>("/admin/orders/");
  return Array.isArray(response.data) ? response.data : [];
}

export async function advanceOrder(orderId: string | number): Promise<Order> {
  const response = await api.post<Order>(
    `/admin/order/${orderId}/advance/`
  );
  return response.data;
}

export async function rejectOrder(orderId: string | number): Promise<Order> {
  const response = await api.post<Order>(
    `/admin/order/${orderId}/reject/`
  );
  return response.data;
}