import { useEffect, useState } from "react";
import { api } from "@/lib/axions";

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
        const response = await api.get<{ daily_sales?: DailySale[] }>(
          "/admin/stats/daily/"
        );

        setData(response.data.daily_sales ?? []);
      } catch (error) {
        console.log("Erro ao carregar vendas diárias:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchDailySales();
  }, []);

  return { data, loading };
}
