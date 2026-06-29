import { api } from "@/lib/axions"

export type Category = {
  id: number
  name: string
  slug: string
  description?: string
}

export type CreateCategoryDTO = {
  name: string
  slug?: string
  description?: string
}

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    const { data } = await api.get<Category[]>("/admin/categories/")
    return data
  },

  async create(payload: CreateCategoryDTO): Promise<Category> {
    const { data } = await api.post<Category>("/admin/categories/create/", payload)
    return data
  },

  async update(id: number, payload: Partial<CreateCategoryDTO>): Promise<void> {
    await api.put(`/admin/categories/${id}/update/`, payload)
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/categories/${id}/delete/`)
  },
}
