import { useQuery } from "@tanstack/react-query"
import { AdminStatsService } from "@/services/admin-stats.service"
import type { ChartFilterValue } from "@/store/chart-filter.store"

export type StatsCardData = {
  total_sales: { value: number; trend?: number; trend_type?: string; period?: string }
  customers: { value: number; trend?: number; trend_type?: string; period?: string }
  orders: { value: number; trend?: number; trend_type?: string; period?: string }
  completion_rate: { value: number; trend?: number; trend_type?: string; period?: string }
}

export function useFilteredStatsCards(filter: ChartFilterValue) {
  return useQuery({
    queryKey: ["admin-stats-cards", filter],
    queryFn: async (): Promise<StatsCardData> => {
      switch (filter) {
        case "daily": {
          const res = await AdminStatsService.getDaily()
          return {
            total_sales: {
              value: res.cards.total_sales.value,
              trend: res.cards.total_sales.trend,
              trend_type: res.cards.total_sales.trend_type,
              period: "Hoje",
            },
            customers: {
              value: res.cards.customers.value,
              trend: res.cards.customers.trend,
              trend_type: res.cards.customers.trend_type,
              period: res.cards.customers.period ?? "Hoje",
            },
            orders: {
              value: res.cards.today_orders.value,
              trend: res.cards.today_orders.trend,
              trend_type: res.cards.today_orders.trend_type,
              period: "Hoje",
            },
            completion_rate: {
              value: res.cards.completion_rate.value,
              trend: res.cards.completion_rate.trend,
              trend_type: res.cards.completion_rate.trend_type,
              period: res.cards.completion_rate.period ?? "Hoje",
            },
          }
        }

        case "weekly": {
          const res = await AdminStatsService.getWeekly()
          return {
            total_sales: {
              value: res.cards.total_sales.value,
              trend: res.cards.total_sales.trend,
              trend_type: res.cards.total_sales.trend_type,
              period: res.cards.total_sales.period ?? "Últimos 30 dias",
            },
            customers: {
              value: res.cards.customers.value,
              trend: res.cards.customers.trend,
              trend_type: res.cards.customers.trend_type,
              period: res.cards.customers.period ?? "Últimos 30 dias",
            },
            orders: {
              value: res.cards.todays_orders.value,
              trend: res.cards.todays_orders.trend,
              trend_type: res.cards.todays_orders.trend_type,
              period: res.cards.todays_orders.period ?? "Últimos 30 dias",
            },
            completion_rate: {
              value: res.cards.completion_rate.value,
              trend: res.cards.completion_rate.trend,
              trend_type: res.cards.completion_rate.trend_type,
              period: res.cards.completion_rate.period ?? "Últimos 30 dias",
            },
          }
        }

        case "monthly": {
          const res = await AdminStatsService.getMonthly()
          return {
            total_sales: {
              value: res.cards.total_sales.value,
              trend: res.cards.total_sales.trend,
              trend_type: res.cards.total_sales.trend_type,
              period: res.cards.total_sales.period ?? "Este mês",
            },
            customers: {
              value: res.cards.customers.value,
              trend: res.cards.customers.trend,
              trend_type: res.cards.customers.trend_type,
              period: res.cards.customers.period ?? "Este mês",
            },
            orders: {
              value: (res.cards.month_orders ?? res.cards.todays_orders)?.value ?? 0,
              trend: res.cards.month_orders?.trend,
              trend_type: res.cards.month_orders?.trend_type,
              period: res.cards.month_orders?.period ?? "Este mês",
            },
            completion_rate: {
              value: res.cards.completion_rate.value,
              trend: res.cards.completion_rate.trend,
              trend_type: res.cards.completion_rate.trend_type,
              period: res.cards.completion_rate.period ?? "Este mês",
            },
          }
        }

        case "annual": {
          const res = await AdminStatsService.getAnnual()
          return {
            total_sales: {
              value: res.cards.total_sales.value,
              trend: res.cards.total_sales.trend,
              trend_type: res.cards.total_sales.trend_type,
              period: res.cards.total_sales.period ?? "Este ano",
            },
            customers: {
              value: res.cards.customers.value,
              trend: res.cards.customers.trend,
              trend_type: res.cards.customers.trend_type,
              period: res.cards.customers.period ?? "Este ano",
            },
            orders: {
              value: (res.cards.year_orders ?? res.cards.todays_orders)?.value ?? 0,
              trend: res.cards.year_orders?.trend,
              trend_type: res.cards.year_orders?.trend_type,
              period: res.cards.year_orders?.period ?? "Este ano",
            },
            completion_rate: {
              value: res.cards.completion_rate.value,
              trend: res.cards.completion_rate.trend,
              trend_type: res.cards.completion_rate.trend_type,
              period: res.cards.completion_rate.period ?? "Este ano",
            },
          }
        }

        default:
          return {
            total_sales: { value: 0, period: "" },
            customers: { value: 0, period: "" },
            orders: { value: 0, period: "" },
            completion_rate: { value: 0, period: "" },
          }
      }
    },
  })
}
