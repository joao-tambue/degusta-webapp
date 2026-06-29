import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { categoriesService, type CreateCategoryDTO } from "@/services/categories.service"
import { notify } from "@/lib/notification"

export const CATEGORIES_KEY = ["categories"] as const

export function useCategories() {
  const queryClient = useQueryClient()

  const { data: categories = [], isLoading } = useQuery({
    queryKey: CATEGORIES_KEY,
    queryFn: categoriesService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: (payload: CreateCategoryDTO) => categoriesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY })
      notify.success("Categoria criada com sucesso!")
    },
    onError: () => notify.error("Erro ao criar categoria."),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateCategoryDTO> }) =>
      categoriesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY })
      notify.success("Categoria atualizada!")
    },
    onError: () => notify.error("Erro ao atualizar categoria."),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoriesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY })
      notify.success("Categoria removida.")
    },
    onError: () => notify.error("Erro ao remover categoria."),
  })

  return {
    categories,
    isLoading,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    remove: deleteMutation.mutate,
    isRemoving: deleteMutation.isPending,
  }
}
