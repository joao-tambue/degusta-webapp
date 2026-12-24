import { useEffect, useState } from "react";
import { useAdminRealtimeRefresh } from "./useAdminRealtimeRefresh";
import { AdminStatsService } from "@/services/admin-stats.service";

interface DailySale {
  day: string;
  total: number;
  count: number;
}

export function useDailySales() {
  const [data, setData] = useState<DailySale[]>([]);
  const [loading, setLoading] = useState(true);
  // Incrementado por eventos SSE para voltar a buscar os dados.
  const [version, setVersion] = useState(0);

  useAdminRealtimeRefresh(() => setVersion((v) => v + 1));

  useEffect(() => {
    async function fetchDailySales() {
      try {
        const response = await AdminStatsService.getDaily();
        setData((response as unknown as { daily_sales?: DailySale[] }).daily_sales ?? []);
      } catch (error) {
        console.log("Erro ao carregar vendas diárias:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchDailySales();
  }, [version]);

  return { data, loading };
}
