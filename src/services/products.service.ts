import { api } from "@/lib/axions"
import type { Product } from "@/components/products/types/product"

export type CreateProductPayload = {
  name: string
  description: string
  price: string
  stock: string
  category: string
  image: File
}

export const productsService = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get("/get-products/")
    return response.data
  },

  // Usado pelo WS para buscar o produto completo após product_created
  getById: async (id: number): Promise<Product> => {
    const response = await api.get(`/products/${id}/`)
    return response.data
  },

  create: async (payload: CreateProductPayload): Promise<Product> => {
    const formData = new FormData()
    formData.append("name", payload.name)
    formData.append("description", payload.description)
    formData.append("price", payload.price)
    formData.append("stock", payload.stock)
    formData.append("category", payload.category)
    formData.append("image", payload.image)

    const response = await api.post("/admin/product/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return response.data
  },

  update: async (id: number, data: Partial<Product>): Promise<Product> => {
    const payload = {
      ...data,
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.stock !== undefined && { stock: parseInt(String(data.stock), 10) }),
    }
    const response = await api.put(`/product/${id}/`, payload)
    return response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/product/${id}/delete/`)
  },
}