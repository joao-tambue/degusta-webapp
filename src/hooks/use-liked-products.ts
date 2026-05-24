import { useEffect, useState } from "react";
import { LikedProduct, likedProductsService } from "@/services/liked-products.service";
import { productsService } from "@/services/products.service";

export function useLikedProducts() {
  const [data, setData] = useState<LikedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);

        // Busca em paralelo para não bloquear um no outro
        const [liked, products] = await Promise.all([
          likedProductsService.getAll(),
          productsService.getAll(),
        ]);

        // Monta um mapa id → name para lookup O(1)
        const nameMap = new Map(
          products.map((p) => [Number(p.id), p.name])
        );

        const enriched: LikedProduct[] = liked
          .sort((a, b) => b.total - a.total)
          .map((item) => ({
            product: item.product,
            name: nameMap.get(item.product) ?? `Produto #${item.product}`,
            total: item.total,
          }));

        setData(enriched);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Erro ao carregar produtos"));
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, []);

  return { data, isLoading, error };
}