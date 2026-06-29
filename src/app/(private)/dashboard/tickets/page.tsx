"use client";

import { useState } from "react";
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { NavActions } from "@/components/nav-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Printer, Check } from "lucide-react";

import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";
import { PermissionDenied } from "@/components/permissions/PermissionDenied";
import { useTickets, useMarkTicketPrinted, usePrintTicket } from "@/hooks/useTickets";

function TicketsSkeleton() {
  return (
    <div className="bg-white rounded-lg border">
      <div className="p-6 space-y-4">
        <Skeleton className="h-6 w-48" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function TicketsPage() {
  const user = useAuthStore((s) => s.user);
  if (!can(user?.role ?? null, "TICKETS")) {
    return <PermissionDenied feature="Tickets" />;
  }

  const { data: tickets, isLoading } = useTickets();
  const markPrinted = useMarkTicketPrinted();
  const printTicket = usePrintTicket();

  const [printingId, setPrintingId] = useState<number | null>(null);

  async function handlePrint(id: number) {
    setPrintingId(id);
    await printTicket.mutateAsync(id);
    setPrintingId(null);
  }

  return (
    <SidebarInset className="bg-[#F8F8F8]">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1">
                  Tickets de Cozinha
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
                <h2 className="text-lg font-semibold">Tickets de Cozinha</h2>
                <p className="text-sm text-gray-500">
                  Pedidos pendentes de preparo na cozinha
                </p>
              </div>
            </div>

            {isLoading ? (
              <TicketsSkeleton />
            ) : !tickets || tickets.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-gray-500">
                <p>Nenhum ticket encontrado.</p>
              </div>
            ) : (
              <div className="p-4 overflow-x-auto">
                <table className="min-w-[800px] w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 text-left border-b">
                      <th className="py-3 pl-4">Ticket</th>
                      <th className="py-3">Pedido</th>
                      <th className="py-3">Cliente</th>
                      <th className="py-3">Itens</th>
                      <th className="py-3">Status</th>
                      <th className="py-3">Data</th>
                      <th className="py-3 pr-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="py-4 pl-4 font-medium">
                          #{ticket.id}
                        </td>
                        <td className="py-4">#{ticket.order}</td>
                        <td className="py-4">{ticket.customer_name ?? "-"}</td>
                        <td className="py-4">
                          {ticket.items?.length ?? 0} item(ns)
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2 py-1 text-xs rounded ${
                              ticket.printed
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {ticket.printed ? "Impresso" : "Pendente"}
                          </span>
                        </td>
                        <td className="py-4">
                          {ticket.created_at
                            ? new Date(ticket.created_at).toLocaleDateString()
                            : "-"}
                        </td>
                        <td className="py-4 pr-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePrint(ticket.id)}
                              disabled={printingId === ticket.id}
                              title="Imprimir ticket"
                              className="h-8 w-8 p-0"
                            >
                              <Printer size={16} />
                            </Button>

                            {!ticket.printed && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markPrinted.mutate(ticket.id)}
                                disabled={markPrinted.isPending}
                                title="Marcar como impresso"
                                className="h-8 w-8 p-0 text-green-600"
                              >
                                <Check size={16} />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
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
