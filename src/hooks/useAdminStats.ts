import { useQuery } from "@tanstack/react-query"
import { AdminStatsService } from "@/services/admin-stats.service"

type FilterType = "monthly" | "annual"

export function useAdminStats(filter: FilterType) {
  return useQuery({
    queryKey: ["admin-stats", filter],
    queryFn: async () => {
      if (filter === "monthly") {
        const res = await AdminStatsService.getMonthly()
        return res.daily_sales.map(item => ({
          label: item.day,
          value: item.total,
        }))
      }

      const res = await AdminStatsService.getAnnual()
      return res.monthly_sales.map(item => ({
        label: item.month,
        value: item.total,
      }))
    },
  })
}
