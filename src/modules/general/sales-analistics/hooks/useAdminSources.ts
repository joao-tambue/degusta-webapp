import { useQuery } from "@tanstack/react-query"
import { AdminStatsService } from "@/modules/general/sales-analistics/services/admin-stats.service"

export function useAdminSources() {
  return useQuery({
    queryKey: ["admin-sources"],
    queryFn: async () => {
      const data = await AdminStatsService.getSources()

      return data.map((item, index) => ({
        name: item.source,
        value: item.total,
        fill: `var(--chart-${index + 1})`,
      }))
    },
  })
}