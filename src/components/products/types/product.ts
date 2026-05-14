export type Product = {
  id: number
  name: string
  slug: string
  description: string
  price: string
  stock: string
  image: string
}

export type WsProductEvent = {
  event: "product_created" | "product_updated" | "product_deleted"
} & Product