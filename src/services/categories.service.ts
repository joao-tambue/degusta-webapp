import { api } from "@/lib/axions"

export type Category = {
  id: number
  name: string
}

export type CreateCategoryDTO = {
  name: string
}

export const categoriesService = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get("/categories/")
    return response.data
  },

  create: async (payload: CreateCategoryDTO): Promise<Category> => {
    const response = await api.post("/admin/categories/create/", payload)
    return response.data
  },

  update: async (id: number, payload: CreateCategoryDTO): Promise<Category> => {
    const response = await api.put(`/admin/categories/${id}/update/`, payload)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/categories/${id}/delete/`)
  },
}
