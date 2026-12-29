import { api } from "@/lib/axions";
import { useEffect, useState } from "react";
import { useAdminRealtimeRefresh } from "./useAdminRealtimeRefresh";

interface CardData {
  value: number;
  trend?: number;
  trend_type?: string;
  period: string;
}

interface StatsCards {
  total_sales: CardData;
  customers: CardData;
  todays_orders: CardData;
  completion_rate: CardData;
}

// aqui é today_orders, no semanal é todays_orders
interface DailyStatsResponse {
  cards: Omit<StatsCards, "todays_orders"> & { today_orders: CardData };
}

export function useStats() {
  const [data, setData] = useState<{ cards: StatsCards } | null>(null);
  const [loading, setLoading] = useState(true);
  // Incrementado por eventos SSE para voltar a buscar os dados.
  const [version, setVersion] = useState(0);

  useAdminRealtimeRefresh(() => setVersion((v) => v + 1));

  function normalizeCard(card?: Partial<CardData>): CardData {
    return {
      value: card?.value ?? 0,
      trend: card?.trend,
      trend_type: card?.trend_type,
      period: card?.period ?? "",
    };
  }

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await api.get<DailyStatsResponse>("/admin/stats/daily/");

        const cards = response.data?.cards;

        setData({
          cards: {
            total_sales: normalizeCard(cards?.total_sales),
            customers: normalizeCard(cards?.customers),
            todays_orders: normalizeCard(cards?.today_orders),
            completion_rate: normalizeCard(cards?.completion_rate),
          },
        });
      } catch (error: unknown) {
        const axiosErr = error as { response?: { status?: number } };
        if (axiosErr?.response?.status !== 403) {
          console.error("Erro ao carregar estatísticas:", error);
        }
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [version]);

  return { data, loading };
}
