export type CardStat = {
  value: number
  label?: string
}

export type StatsCards = {
  total_sales: CardStat
  customers: CardStat
  month_orders?: CardStat
  year_orders?: CardStat
  completion_rate: CardStat
}

/* Mensais */
export type DailySale = {
  day: string
  total: number
  count: number
}

export type MonthlyStatsResponse = {
  cards: StatsCards
  daily_sales: DailySale[]
}

/* Anuais */
export type MonthlySale = {
  month: string
  total: number
  count: number
}

export type AnnualStatsResponse = {
  cards: StatsCards
  monthly_sales: MonthlySale[]
}

/* Fontes */
export type SourceStats = {
  source: string
  total: number
}

export interface WeeklyStatsResponse {
  daily_sales: {
    day: string // ex: "Mon", "Tue" ou "2026-01-29"
    total: number
  }[]
}