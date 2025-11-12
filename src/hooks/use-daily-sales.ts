import { useEffect, useState } from "react";
import api from "@/services/api";

interface DailySale {
  day: string;
  total: number;
  count: number;
}

export function useDailySales() {
  const [data, setData] = useState<DailySale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDailySales() {
      try {
        const response = await api.get<{ daily_sales: DailySale[] }>("/admin/stats");
        setData(response.data.daily_sales);
      } catch (error) {
        console.error("Erro ao carregar vendas diárias:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDailySales();
  }, []);

  return { data, loading };
}