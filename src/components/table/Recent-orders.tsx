"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import Link from "next/link";
import { Check, Trash, X } from "lucide-react";
import { SkeletonRecentOrders } from "../skeletons/SkeletonRecentOrders";
import { Order } from "@/types/recent-order";

export default function RecentOrders() {

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/admin/orders/");
        const data = Array.isArray(res.data) ? (res.data as Order[]) : [];

        const sorted = [...data].sort((a: Order, b: Order) => {
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });

        setOrders(sorted.slice(0, 5)); // pega os 5 mais recentes
      } catch (error) {
        console.error("Erro ao carregar pedidos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <SkeletonRecentOrders/>;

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
            order.status === "paid"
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
        <div className="flex justify-end gap-1 sm:gap-2">
          <button
            title="Aceitar pedido"
            className="p-2 rounded hover:bg-green-100 text-green-600"
          >
            <Check size={16} />
          </button>

          <button
            title="Negar pedido"
            className="p-2 rounded hover:bg-red-100 text-red-600"
          >
            <X size={16} />
          </button>
        </div>
      </td>
    </tr>
  ))}

  {orders.length === 0 && (
    <tr>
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