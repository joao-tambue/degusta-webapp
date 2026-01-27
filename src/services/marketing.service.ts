import { MarketingPost, CreateMarketingPostDTO } from '@/types/marketing'
import api from './api'

interface MarketingApiResponse {
  id: string
  title: string
  cover: string
}

function formatDate(date: string) {
  // input: 2026-01-15 → output: 15-01-2026
  const [year, month, day] = date.split('-')
  return `${day}-${month}-${year}`
}

export const marketingService = {
  async getAll(): Promise<MarketingPost[]> {
    const { data } = await api.get<MarketingApiResponse[]>(
      '/admin/marketing/'
    )

    return data.map(item => ({
      id: item.id,
      title: item.title,
      cover: item.cover,
      status: 'scheduled',
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString()
    }))
  },

  async activate(id: string) {
    await api.post(`/admin/marketing/${id}/activate/`)
  },

  async deactivate(id: string) {
    await api.post(`/admin/marketing/${id}/deactivate/`)
  },

  async create(data: CreateMarketingPostDTO) {
    const formData = new FormData()

    if (data.title) {
      formData.append('title', data.title)
    }

    if (data.start_date) {
      formData.append(
        'start_date',
        formatDate(data.start_date)
      )
    }

    if (data.end_date) {
      formData.append(
        'end_date',
        formatDate(data.end_date)
      )
    }

    if (data.discount_percent !== undefined) {
      formData.append(
        'discount_percent',
        String(data.discount_percent)
      )
    }

    if (data.cover) {
      formData.append('cover', data.cover)
    }

    await api.post('/admin/marketing/create/', formData)
  }
}
