"use client";

import { useStats } from "@/hooks/use-stats";
import { SectionCards } from "./section-cards";
import { SkeletonCardsStats } from "../SkeletonCardsStats";

export function CardsStats() {
  const { data, loading } = useStats();

  if (loading) return <SkeletonCardsStats />
  if (!data) return (
    <div className="flex items-center justify-center h-32 bg-white rounded-md shadow-sm">
      <p className="text-center text-gray-500">Nenhum dado disponível</p>
    </div>
  )

  const { total_sales, customers, todays_orders, completion_rate } = data.cards;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SectionCards
        title="Total de Vendas"
        price={`${total_sales.value.toLocaleString()} Kz`}
        analitics={`${total_sales.trend_type || ""}`}
      />

      <SectionCards
        title="Clientes"
        price={`${customers.value.toLocaleString()}`}
        analitics={`${customers.trend_type || ""}`}
        clients={`${customers.period}`}
      />

      <SectionCards
        title="Total de Pedidos"
        price={`${todays_orders.value.toLocaleString()}`}
        analitics={`${todays_orders.trend_type || ""}`}
      />

      <SectionCards
        title="Taxa de Conclusão"
        price={`${completion_rate.value.toLocaleString()}%`}
        analitics={`${completion_rate.period}`}
      />
    </div>
  );
}
