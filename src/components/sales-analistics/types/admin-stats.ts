export type CardStat = {
  value: number
  trend?: number
  trend_type?: string
  period?: string
}

export type StatsCards = {
  total_sales: CardStat
  customers: CardStat
  month_orders?: CardStat
  year_orders?: CardStat
  todays_orders?: CardStat
  today_orders?: CardStat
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

/* Diários */
export type DailyStatsResponse = {
  cards: {
    total_sales: CardStat
    customers: CardStat
    today_orders: CardStat
    completion_rate: CardStat
  }
}

export interface WeeklyStatsResponse {
  cards: {
    total_sales: CardStat
    customers: CardStat
    todays_orders: CardStat
    completion_rate: CardStat
  }
  daily_sales: {
    day: string
    total: number
  }[]
}