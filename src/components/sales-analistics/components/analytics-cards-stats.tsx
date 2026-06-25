"use client";

import { useChartFilterStore } from "@/store/chart-filter.store";
import { useFilteredStatsCards } from "@/hooks/use-filtered-stats-cards";
import { SectionCards } from "@/components/dashboard/components/cards-stats/section-cards";
import { SkeletonCardsStats } from "@/components/dashboard/components/SkeletonCardsStats";

export function AnalyticsCardsStats() {
  const { filter } = useChartFilterStore();
  const { data, isLoading } = useFilteredStatsCards(filter);

  if (isLoading) return <SkeletonCardsStats />
  if (!data) return (
    <div className="flex items-center justify-center h-32 bg-white rounded-md shadow-sm">
      <p className="text-center text-gray-500">Nenhum dado disponível</p>
    </div>
  )

  const { total_sales, customers, orders, completion_rate } = data;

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
        price={`${orders.value.toLocaleString()}`}
        analitics={`${orders.trend_type || ""}`}
      />

      <SectionCards
        title="Taxa de Conclusão"
        price={`${completion_rate.value.toLocaleString()}%`}
        analitics={`${completion_rate.period}`}
      />
    </div>
  );
}
