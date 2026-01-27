export type MarketingStatus = 'active' | 'scheduled' | 'ended'

export interface MarketingPost {
  id: string
  title: string
  cover: string
  status: MarketingStatus
  description?: string
  discount?: number
  startDate: string
  endDate: string
  products?: string[]
}

export interface CreateMarketingPostDTO {
  title?: string | undefined
  cover?: File
  discount_percent?: number
  start_date?: string | undefined
  end_date?: string | undefined
}