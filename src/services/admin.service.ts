import { api } from "@/lib/axions";

export interface Admin {
  id: number;
  name: string;
  email: string;
  phone: string;
  cargo: string | null;
  is_active: boolean;
  data_joined: string;
  role: {
    id: number;
    name: string;
  } | null;
}

export type RegisterAdminData = {
  name: string;
  email: string;
  phone: string;
  password: string;
  cargo?: string;
  role?: number;
};

export interface RegisterAdminResponse {
  id: number;
  email: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export type UpdateAdminData = {
  email?: string;
  name?: string;
  phone?: string;
  cargo?: string;
};

export const adminService = {
  /**
   * POST /auth/admin/register/
   * Cria um novo admin. role é opcional (default: ADMIN = 2).
   */
  register: async (
    data: RegisterAdminData,
  ): Promise<RegisterAdminResponse> => {
    const { data: response } = await api.post<RegisterAdminResponse>(
      "/auth/admin/register/",
      data,
    );
    return response;
  },

  /**
   * GET /admin/list
   * Retorna todos os admins registados.
   */
  list: async (): Promise<Admin[]> => {
    const { data } = await api.get<Admin[]>("/admin/list");
    return data;
  },

  /**
   * DELETE /admin/delete/{id}/
   * Apaga um admin pelo id. Retorna 204 No Content.
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/delete/${id}/`);
  },

  /**
   * PUT /admin/update/{id}/
   * Atualiza dados de um admin.
   */
  update: async (id: number, data: UpdateAdminData): Promise<void> => {
    await api.put(`/admin/update/${id}/`, data);
  },
};