import { useEffect, useState } from "react";
import { LikedProduct, likedProductsService } from "@/services/liked-products.service";

export function useLikedProducts() {
  const [data, setData] = useState<LikedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);

        const liked = await likedProductsService.getAll();

        const top: LikedProduct[] = liked
          .sort((a, b) => b.total - a.total)
          .slice(0, 5)
          .map((item) => ({
            product_id: item.product_id,
            name: item.name,
            total: item.total,
          }));

        setData(top);
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status?: number } };
        if (axiosErr?.response?.status !== 403) {
          setError(err instanceof Error ? err : new Error("Erro ao carregar produtos"));
        }
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, []);

  return { data, isLoading, error };
}