"use client";

import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { NavActions } from "@/components/nav-actions";
import { SkeletonOrdersTable } from "@/components/skeletons/SkeletonOrdersTable";
import { useRecentOrders } from "@/hooks/useRecentOrders";
import { OrderActions } from "../../../../components/order/components/OrderActions";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { exportService } from "@/services/export.service";
import { ArrowLeft, ShieldAlert, Download } from "lucide-react";

export default function OrdersPage() {
  const [title] = useState("Dashboard / Pedidos");
  const router = useRouter();

  const { orders, loading, forbidden, onAdvance, onReject } =
    useRecentOrders(999);

  return (
    <SidebarInset className="bg-[#F8F8F8]">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger />

          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />

          {/* BTN VOLTAR */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
          >
            <ArrowLeft size={18} />
            Voltar
          </button>

          <Separator
            orientation="vertical"
            className="mx-2 data-[orientation=vertical]:h-4"
          />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="ml-auto px-3">
          <NavActions />
        </div>
      </header>

      <div className="px-6">
        <section className="flex flex-col gap-5">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-lg font-semibold">
                  Lista de Pedidos
                </h2>
                <p className="text-sm text-gray-500">
                  Visualize todos os pedidos realizados no sistema
                </p>
              </div>
              <button
                onClick={exportService.orders}
                className="flex items-center gap-2 border border-gray-200 text-gray-700 rounded px-3 py-2 text-xs sm:text-sm hover:bg-gray-50"
              >
                <Download size={14} /> Exportar CSV
              </button>
            </div>

            {loading ? (
              <SkeletonOrdersTable />
            ) : forbidden ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <ShieldAlert className="h-10 w-10 text-amber-500 mb-3" />
                <p className="text-gray-500">Não tens permissão para visualizar pedidos.</p>
              </div>
            ) : (
              <div className="p-4 overflow-x-auto">
                <table className="min-w-[980px] w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 text-left border-b">
                      <th className="py-3 pl-4">Cliente</th>
                      <th className="py-3">Email</th>
                      <th className="py-3">Telefone</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Total</th>
                      <th className="py-3">Endereço</th>
                      <th className="py-3">Data</th>
                      <th className="py-3 pr-4 text-right">Ação</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="py-4 pl-4 font-medium">
                          {order.customer?.name}
                        </td>
                        <td className="py-4">
                          {order.customer?.email}
                        </td>
                        <td className="py-4">
                          {order.customer?.phone}
                        </td>
                        <td className="py-4">
                          <span className="px-2 py-1 text-xs rounded bg-gray-100">
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4">
                          Kz {order.total}
                        </td>
                        <td className="py-4 text-gray-600">
                          {order.delivery_address}
                        </td>
                        <td className="py-4">
                          {order.created_at &&
                            new Date(
                              order.created_at
                            ).toLocaleDateString()}
                        </td>
                        <td className="py-4 pr-4 text-right">
                          <OrderActions
                            order={order}
                            onAdvance={onAdvance}
                            onReject={onReject}
                          />
                        </td>
                      </tr>
                    ))}

                    {orders.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="py-8 text-center text-gray-500"
                        >
                          Nenhum pedido encontrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </SidebarInset>
  );
}