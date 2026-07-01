import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { couponsService, type CreateCouponDTO } from "@/services/coupons.service"
import { notify } from "@/lib/notification"

export const COUPONS_KEY = ["coupons"] as const

export function useCoupons() {
  const queryClient = useQueryClient()

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: COUPONS_KEY,
    queryFn: couponsService.getAll,
  })

  const createMutation = useMutation({
    mutationFn: (payload: CreateCouponDTO) => couponsService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COUPONS_KEY })
      notify.success("Cupão criado com sucesso!")
    },
    onError: () => notify.error("Erro ao criar cupão."),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CreateCouponDTO> }) =>
      couponsService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COUPONS_KEY })
      notify.success("Cupão atualizado!")
    },
    onError: () => notify.error("Erro ao atualizar cupão."),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => couponsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COUPONS_KEY })
      notify.success("Cupão removido.")
    },
    onError: () => notify.error("Erro ao remover cupão."),
  })

  return {
    coupons,
    isLoading,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    remove: deleteMutation.mutate,
    isRemoving: deleteMutation.isPending,
  }
}
