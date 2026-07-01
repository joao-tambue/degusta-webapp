"use client";

import Link from "next/link";
import { Check, Send, X } from "lucide-react";
import { SkeletonRecentOrders } from "./SkeletonRecentOrders";
import { useRecentOrders } from "@/hooks/useRecentOrders";
import { OrderStatus } from "@/components/order/types/recent-order";
import { useMotoboys } from "@/hooks/useMotoboys";
import { useState } from "react";
import { OrderMotoboyDropdown } from "../../order/components/order-motoboy-dropdown";

export function RecentOrders() {
  const { orders, loading, forbidden, onAdvance, onReject } = useRecentOrders(5);
  const [openOrderId, setOpenOrderId] = useState<string | number | null>(null);

  const orderId = openOrderId ? Number(openOrderId) : 0;
  const {
    motoboys,
    sendOrderToMotoboy,
  } = useMotoboys(orderId);



  if (loading) return <SkeletonRecentOrders />;

  if (forbidden) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b">
          <div>
            <h2 className="text-base sm:text-lg font-semibold">
              Pedidos Recentes
            </h2>
          </div>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500">
          <p>Não tens permissão para visualizar pedidos.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b">
        <div>
          <h2 className="text-base sm:text-lg font-semibold">
            Pedidos Recentes
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">
            Últimos 5 pedidos realizados recentemente
          </p>
        </div>

        <Link
          href="/dashboard/orders"
          className="self-start sm:self-auto text-sky-600 hover:underline text-sm font-medium"
        >
          Ver todos
        </Link>
      </div>

      <div className="px-2 sm:px-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 text-left border-b">
              <th className="py-3 pl-3 sm:pl-4">Cliente</th>
              <th className="py-3 hidden md:table-cell">Email</th>
              <th className="py-3">Status</th>
              <th className="py-3">Total</th>
              <th className="py-3 hidden lg:table-cell">Data</th>
              <th className="py-3 pr-3 sm:pr-4 text-right">Ação</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-b last:border-b-0 hover:bg-gray-50"
              >
                <td className="py-3 pl-3 sm:pl-4 font-medium text-gray-800">
                  {order.customer?.name}
                </td>

                <td className="py-3 hidden md:table-cell text-gray-600">
                  {order.customer?.email}
                </td>

                <td className="py-3">
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      order.status === OrderStatus.Delivered
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="py-3 font-medium">
                  Kz {order.total}
                </td>

                <td className="py-3 hidden lg:table-cell">
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : "-"}
                </td>

                <td className="py-3 pr-3 sm:pr-4 text-right">
                  <div className="flex justify-end gap-2">

                    {order.status === OrderStatus.Pending && (
                      <>
                        <button
                          title="Aceitar pedido"
                          onClick={() => onAdvance(order.id)}
                          className="p-2 rounded hover:bg-green-100 text-green-600"
                        >
                          <Check size={16} />
                        </button>

                        <button
                          title="Negar pedido"
                          onClick={() => onReject(order.id)}
                          className="p-2 rounded hover:bg-red-100 text-red-600"
                        >
                          <X size={16} />
                        </button>
                      </>
                    )}

                    {/* Estado: ACEITE */}
                    {order.status === OrderStatus.Accepted && (
                      <div className="relative">
                        <button
                          title="Enviar para"
                          onClick={() =>
                            setOpenOrderId(
                              openOrderId === order.id ? null : order.id
                            )
                          }
                          className="p-2 rounded hover:bg-blue-100 text-blue-600"
                        >
                          <Send size={16} />
                        </button>

                        {openOrderId === order.id && (
                          <OrderMotoboyDropdown
                            motoboys={motoboys}
                            onSelect={(motoboyId) =>
                              sendOrderToMotoboy(motoboyId, () => {
                                onAdvance(order.id)
                                setOpenOrderId(null)
                              })
                            }
                            onClose={() => setOpenOrderId(null)}
                          />
                        )}
                      </div>
                    )}
                    {order.status === OrderStatus.OnTheWay && (
                    <button
                      title="Marcar como entregue"
                      onClick={() => onAdvance(order.id)}
                      className="p-2 rounded hover:bg-green-100 text-green-600"
                    >
                      <Check size={16} />
                    </button>
                  )}

                  </div>
                </td>


              </tr>
            ))}

            {orders.length === 0 && (
              <tr key="empty">
                <td
                  colSpan={6}
                  className="py-6 text-center text-gray-500 text-sm"
                >
                  Nenhum pedido recente.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
