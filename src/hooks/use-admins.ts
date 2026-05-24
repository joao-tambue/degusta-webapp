"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/lib/notification";
import { adminService } from "@/services/admin.service";
import { AddEmployeeFormData } from "@/schemas/employee.schema";


export const ADMINS_KEY = ["admins"] as const;

export function useAdmins() {
  const queryClient = useQueryClient();

  const {
    data: admins = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ADMINS_KEY,
    queryFn: adminService.list,
  });

  const registerMutation = useMutation({
    mutationFn: (data: AddEmployeeFormData) =>
      adminService.register({ ...data, role: 2 }), // 2 = ADMIN por defeito
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
      notify.success("Funcionário adicionado com sucesso!");
    },
    onError: (error: { response?: { data?: { detail?: string; message?: string } } }) => {
      const message =
        error?.response?.data?.detail ??
        error?.response?.data?.message ??
        "Erro ao adicionar funcionário.";
      notify.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
      notify.success("Funcionário removido.");
    },
    onError: () => {
      notify.error("Erro ao remover funcionário.");
    },
  });

  return {
    admins,
    isLoading,
    isError,

    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,

    remove: deleteMutation.mutate,
    isRemoving: deleteMutation.isPending,
    removingId: deleteMutation.variables, // id que está a ser apagado agora
  };
}