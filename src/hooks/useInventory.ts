import { useEffect, useRef, useState } from "react"
import { productsService } from "@/services/products.service"
import type { Product } from "@/components/products/types/product"

const WS_URL = "wss://degusta.onrender.com/ws/notifications/"
const WS_RECONNECT_DELAY = 3000
const PER_PAGE = 8

type WsEvent = { event: string; id: number } & Partial<Product>

function mergeWsData(existing: Product, incoming: WsEvent): Product {
  const cleaned = Object.fromEntries(
    Object.entries(incoming).filter(([, v]) => v !== null && v !== undefined)
  )
  return { ...existing, ...cleaned }
}

export function useInventory() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showModal, setShowModal] = useState(false)

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productsService.getAll()
        setItems(data)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err)
        setError(message || "Falha ao carregar produtos.")
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
    const connect = () => {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => console.log("🟢 WS conectado")

      ws.onclose = () => {
        console.log("🔴 WS fechado, reconectando em 3s...")
        reconnectTimeoutRef.current = setTimeout(connect, WS_RECONNECT_DELAY)
      }

      ws.onerror = (err) => console.error("WS erro:", err)

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data) as WsEvent
        console.log("📩 WS:", data)

        if (data.event === "product_created") {
          productsService.getById(data.id).then((fullProduct) => {
            setItems((prev) => {
              const exists = prev.some((p) => p.id === fullProduct.id)
              if (exists) return prev
              return [fullProduct, ...prev]
            })
          }).catch((err) => console.error("Erro ao buscar produto criado:", err))
        }

        if (data.event === "product_updated") {
          setItems((prev) =>
            prev.map((p) => (p.id === data.id ? mergeWsData(p, data) : p))
          )
        }

        // Produto removido
        if (data.event === "product_deleted") {
          setItems((prev) => prev.filter((p) => p.id !== data.id))
        }
      }
    }

    connect()

    return () => {
      wsRef.current?.close()
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
    }
  }, [])

  // Lança o erro para o chamador poder reagir (ex: manter modal aberto)
  const updateProduct = async (id: number, data: Partial<Product>) => {
    const updated = await productsService.update(id, data)
    setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
  }

  const handleEdit = (product: Product) => setEditingProduct(product)
  const handleCloseEdit = () => setEditingProduct(null)
  const handleOpenModal = () => setShowModal(true)
  const handleCloseModal = () => setShowModal(false)

  const totalPages = Math.ceil(items.length / PER_PAGE)
  const paginated = items.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const goToPrevPage = () => setPage((p) => Math.max(1, p - 1))
  const goToNextPage = () => setPage((p) => Math.min(totalPages, p + 1))

  return {
    items,
    loading,
    error,
    page,
    totalPages,
    paginated,
    perPage: PER_PAGE,
    showModal,
    editingProduct,
    updateProduct,
    handleEdit,
    handleCloseEdit,
    handleOpenModal,
    handleCloseModal,
    goToPrevPage,
    goToNextPage,
  }
}