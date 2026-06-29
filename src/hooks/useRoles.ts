import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { rolesService, type CreateRoleDTO, type UpdateRoleDTO } from "@/services/roles.service"
import { notify } from "@/lib/notification"

export const ROLES_KEY = ["roles"] as const
export const PERMISSIONS_KEY = ["permissions"] as const

export function useRoles() {
  const queryClient = useQueryClient()

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ROLES_KEY,
    queryFn: rolesService.getAll,
  })

  const { data: permissions = [] } = useQuery({
    queryKey: PERMISSIONS_KEY,
    queryFn: rolesService.getPermissions,
  })

  const createMutation = useMutation({
    mutationFn: (payload: CreateRoleDTO) => rolesService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
      notify.success("Role criada com sucesso!")
    },
    onError: () => notify.error("Erro ao criar role."),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateRoleDTO }) =>
      rolesService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
      notify.success("Role atualizada!")
    },
    onError: () => notify.error("Erro ao atualizar role."),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => rolesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
      notify.success("Role removida.")
    },
    onError: () => notify.error("Erro ao remover role."),
  })

  return {
    roles,
    permissions,
    isLoading,

    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,

    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,

    remove: deleteMutation.mutate,
    isRemoving: deleteMutation.isPending,
    removingId: deleteMutation.variables,
  }
}
