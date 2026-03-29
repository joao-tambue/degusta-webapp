import { useQuery } from "@tanstack/react-query"
import { AdminStatsService } from "@/modules/general/sales-analistics/services/admin-stats.service"

export type FilterType = "weekly" | "monthly" | "annual"

export function useAdminStats(filter: FilterType) {
  return useQuery({
    queryKey: ["admin-stats", filter],
    queryFn: async () => {
      switch (filter) {
        case "weekly": {
          const res = await AdminStatsService.getWeekly()
          return res.daily_sales.map(item => ({
            label: item.day,
            value: item.total,
          }))
        }

        case "monthly": {
          const res = await AdminStatsService.getMonthly()
          return res.daily_sales.map(item => ({
            label: item.day,
            value: item.total,
          }))
        }

        case "annual": {
          const res = await AdminStatsService.getAnnual()
          return res.monthly_sales.map(item => ({
            label: item.month,
            value: item.total,
          }))
        }

        default:
          return []
      }
    },
  })
}