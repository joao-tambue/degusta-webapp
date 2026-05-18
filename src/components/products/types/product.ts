export type Product = {
  id: number
  name: string
  description: string
  price: number
  stock: number
  image: string
}

export type WsProductEvent = {
  event: "product_created" | "product_updated" | "product_deleted"
} & Product