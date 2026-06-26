import { api } from "@/lib/axions"
import {
  MonthlyStatsResponse,
  AnnualStatsResponse,
  WeeklyStatsResponse,
  DailyStatsResponse,
  SourceStats,
} from "@/components/sales-analistics/types/admin-stats"


export const AdminStatsService = {
  async getDaily() {
    const { data } = await api.get<DailyStatsResponse>(
      "/admin/stats/daily/"
    )
    return data
  },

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