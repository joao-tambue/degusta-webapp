import { useEffect, useState, useCallback } from "react";

import { notify } from "@/lib/notification";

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

      notify.error(message);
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

      notify.success("Marketing excluído com sucesso");
    } catch (err) {
      console.error("Erro ao excluir marketing:", err);

      notify.error(err);

      throw err;
    } finally {
      setDeletingId(null);
    }
  }

  async function createPost(data: CreateMarketingPostDTO) {
    try {
      await marketingService.create(data);

      await loadPosts();

      notify.success("Marketing criado com sucesso");
    } catch (err) {
      console.error("Erro ao criar marketing:", err);

      notify.error(err);

      throw err;
    }
  }

  async function addProducts(marketingId: string, productIds: number[]) {
    await marketingService.addProducts(marketingId, productIds);
  }

  async function updatePost(id: string, data: CreateMarketingPostDTO) {
    try {
      await marketingService.update(id, data);
      await loadPosts();
      notify.success("Marketing atualizado com sucesso");
    } catch (err) {
      console.error("Erro ao atualizar marketing:", err);
      notify.error(err);
      throw err;
    }
  }

  async function deactivatePost(id: string) {
    try {
      await marketingService.deactivate(id);
      notify.success("Marketing desativado com sucesso");
    } catch (err) {
      console.error("Erro ao desativar marketing:", err);
      notify.error(err);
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
    updatePost,
    deactivatePost,
    addProducts,
  };
}