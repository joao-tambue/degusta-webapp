import { useEffect, useState, useCallback } from "react";
import {
  MarketingPost,
  MarketingStatus,
  CreateMarketingPostDTO,
} from "../components/marketing/types";
import { marketingService } from "../services/marketing.service";

export function useMarketingPosts() {
  const [posts, setPosts] = useState<MarketingPost[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await marketingService.getAll();
      setPosts(data);
    } catch (err) {
      setError(
        err instanceof Error ? err : new Error("Erro ao carregar posts"),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  async function updateStatus(id: string, status: MarketingStatus) {
    try {
      if (status === "active") await marketingService.activate(id);
      if (status === "ended") await marketingService.deactivate(id);

      setPosts((prev) =>
        prev.map((post) => (post.id === id ? { ...post, status } : post)),
      );
    } catch (err) {
      console.error("Falha ao atualizar status:", err);
      throw err;
    }
  }

  async function deletePost(id: string) {
    // TODO: conectar ao endpoint DELETE quando disponível
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  async function createPost(data: CreateMarketingPostDTO) {
    await marketingService.create(data);
    await loadPosts();
  }

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return { posts, isLoading, error, updateStatus, deletePost, createPost };
}
