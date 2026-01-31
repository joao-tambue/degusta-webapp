import api from "@/services/api"
import {
  MonthlyStatsResponse,
  AnnualStatsResponse,
  WeeklyStatsResponse,
  SourceStats,
} from "@/types/admin-stats"

export const AdminStatsService = {
  async getWeekly() {
    const { data } = await api.get<WeeklyStatsResponse>(
      "/admin/stats/weekly/"
    )
    return data
  },
  
  async getMonthly() {
    const { data } = await api.get<MonthlyStatsResponse>(
      "/admin/stats/monthly/"
    )
    return data
  },

  async getAnnual() {
    const { data } = await api.get<AnnualStatsResponse>(
      "/admin/stats/annual/"
    )
    return data
  },

  async getSources() {
    const { data } = await api.get<SourceStats[]>(
      "/admin/sources/"
    )
    return data
  },
}