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
    mutationFn: (data: AddEmployeeFormData) => {
      const payload = { ...data, role: data.role_id ?? 2 };
      delete payload.role_id;
      payload.cargo = payload.cargo || undefined;
      return adminService.register(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMINS_KEY });
      notify.success("Funcionário adicionado com sucesso!");
    },
    onError: (error: { response?: { data?: Record<string, unknown> } }) => {
      const data = error?.response?.data;
      let message = "Erro ao adicionar funcionário.";

      if (typeof data === "object" && data !== null) {
        if (typeof data.detail === "string") {
          message = data.detail;
        } else if (typeof data.message === "string") {
          message = data.message;
        } else {
          const firstKey = Object.keys(data)[0];
          const firstValue = data[firstKey];
          if (Array.isArray(firstValue)) {
            message = `${firstKey}: ${firstValue[0]}`;
          }
        }
      }

      console.error("Register admin error:", data);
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