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

export type UpdateProductPayload = {
  name?: string
  description?: string
  price?: string | number
  stock?: string | number
  category?: string | number | null
  image?: File | string | null
}

const UPLOAD_TIMEOUT = 60_000

export const productsService = {
  getAll: async (): Promise<Product[]> => {
    const response = await api.get("/search-products/")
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
      timeout: UPLOAD_TIMEOUT,
    })
    return response.data?.project ?? response.data
  },

  update: async (id: number, data: UpdateProductPayload): Promise<Product> => {
    const { image, ...fields } = data
    const payload = {
      ...fields,
      ...(data.price !== undefined && { price: Number(data.price) }),
      ...(data.stock !== undefined && { stock: parseInt(String(data.stock), 10) }),
    }

    if (image instanceof File) {
      const formData = new FormData()
      for (const [key, value] of Object.entries(payload)) {
        formData.append(key, value === null ? "" : String(value))
      }
      formData.append("image", image)
      const response = await api.put(`/admin/product/${id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: UPLOAD_TIMEOUT,
      })
      return response.data?.product ?? response.data
    }

    const response = await api.put(`/admin/product/${id}/`, payload)
    return response.data?.product ?? response.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/admin/product/${id}/delete/`)
  },
}
