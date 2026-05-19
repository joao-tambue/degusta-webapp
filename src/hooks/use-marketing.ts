import { useEffect, useState, useCallback } from "react";

import toast from "react-hot-toast";

import {
  MarketingPost,
  CreateMarketingPostDTO,
} from "../components/marketing/types";

import { marketingService } from "../services/marketing.service";

export function useMarketingPosts() {
  const [posts, setPosts] = useState<MarketingPost[]>([]);
  const [isLoading, setLoading] = useState(true);

  const [error, setError] = useState<Error | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(
    null,
  );

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await marketingService.getAll();

      setPosts(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Erro ao carregar marketing";

      setError(new Error(message));

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  async function deletePost(id: string) {
    try {
      setDeletingId(id);

      await marketingService.delete(id);

      setPosts((prev) =>
        prev.filter((post) => post.id !== id),
      );

      toast.success("Marketing excluído com sucesso");
    } catch (err) {
      console.error("Erro ao excluir marketing:", err);

      toast.error("Falha ao excluir marketing");

      throw err;
    } finally {
      setDeletingId(null);
    }
  }

  async function createPost(data: CreateMarketingPostDTO) {
    try {
      await marketingService.create(data);

      await loadPosts();

      toast.success("Marketing criado com sucesso");
    } catch (err) {
      console.error("Erro ao criar marketing:", err);

      toast.error("Falha ao criar marketing");

      throw err;
    }
  }

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  return {
    posts,
    isLoading,
    error,
    deletingId,
    deletePost,
    createPost,
  };
}