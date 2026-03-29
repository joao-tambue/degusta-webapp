export type MarketingStatus = "active" | "scheduled" | "ended";

export interface MarketingPost {
  id: string;
  title: string;
  cover: string;
  status: MarketingStatus;
  description?: string;
  discount?: number;
  startDate: string;
  endDate: string;
  products?: string[];
}

export interface CreateMarketingPostDTO {
  title?: string;
  cover?: File;
  discount_percent?: number;
  start_date?: string;
  end_date?: string;
}

// Resposta bruta da API — isolada aqui para não vazar para fora do módulo
export interface MarketingApiResponse {
  id: string;
  title: string;
  cover: string;
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  status: "active" | "paused" | "completed";
  channels: string[];
}
