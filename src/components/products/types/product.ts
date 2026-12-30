export type Product = {
  id: number
  name: string
  description: string
  price: number
  stock: number
  image: string
  category?: number | null
  stock_alert_at?: string | null
}

export type ProductFormData = {
  name: string
  description: string
  price: string
  stock: string
  category: string
  imagePreview: string
}

export type WsProductEvent = {
  event: "product_created" | "product_updated" | "product_deleted"
} & Product