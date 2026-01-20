import { useEffect, useState } from "react";
import api from "@/services/api";

interface CardData {
  value: number;
  trend?: number;
  trend_type?: string;
  period: string;
}

interface StatsResponse {
  cards: {
    total_sales: CardData;
    customers: CardData;
    todays_orders: CardData;
    completion_rate: CardData;
  };
}

export function useStats() {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await api.get<StatsResponse>("/admin/stats/weekly/");
        setData(response.data);
      } catch (error) {
        console.error("Erro ao carregar estatísticas:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return { data, loading };
}