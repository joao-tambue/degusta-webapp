import { useEffect, useState, useCallback } from "react";
import {
  MarketingPost,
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
        err instanceof Error
          ? err
          : new Error("Erro ao carregar marketing"),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  async function deletePost(id: string) {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  }

  async function createPost(data: CreateMarketingPostDTO) {
    await marketingService.create(data);
    await loadPosts();
  }

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return {
    posts,
    isLoading,
    error,
    deletePost,
    createPost,
  };
}