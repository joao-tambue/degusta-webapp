import { useEffect, useRef, useState } from "react"
import { productsService } from "@/services/products.service"
import { useAuthStore } from "@/store/useAuthStore"
import { BASE_URL } from "@/constants/api"
import type { Product } from "@/components/products/types/product"

const PER_PAGE = 8

type SseEvent = { event: string; id: number; name?: string; price?: string; stock?: number }

function mergeSseData(existing: Product, incoming: SseEvent): Product {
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
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const sourceRef = useRef<EventSource | null>(null)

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
    const token = useAuthStore.getState().accessToken
    if (!token) return

    const url = `${BASE_URL}/sse/notifications/?token=${token}`
    const source = new EventSource(url)
    sourceRef.current = source

    source.addEventListener("product_created", (e) => {
      try {
        const data = JSON.parse(e.data) as SseEvent
        productsService.getById(data.id).then((fullProduct) => {
          setItems((prev) => {
            const exists = prev.some((p) => p.id === fullProduct.id)
            if (exists) return prev
            return [fullProduct, ...prev]
          })
        }).catch((err) => console.error("Erro ao buscar produto criado:", err))
      } catch {
        console.warn("SSE: erro ao parsear product_created")
      }
    })

    source.addEventListener("product_updated", (e) => {
      try {
        const data = JSON.parse(e.data) as SseEvent
        setItems((prev) =>
          prev.map((p) => (p.id === data.id ? mergeSseData(p, data) : p))
        )
      } catch {
        console.warn("SSE: erro ao parsear product_updated")
      }
    })

    source.addEventListener("product_deleted", (e) => {
      try {
        const data = JSON.parse(e.data) as SseEvent
        setItems((prev) => prev.filter((p) => p.id !== data.id))
      } catch {
        console.warn("SSE: erro ao parsear product_deleted")
      }
    })

    source.onerror = () => {}

    return () => {
      source.close()
      sourceRef.current = null
    }
  }, [])

  const updateProduct = async (id: number, data: Partial<Product>) => {
    const updated = await productsService.update(id, data)
    setItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
  }

  const deleteProduct = async (id: number) => {
    setDeletingId(id)
    try {
      await productsService.delete(id)
      setItems((prev) => prev.filter((item) => item.id !== id))
    } finally {
      setDeletingId(null)
    }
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
    deleteProduct,
    deletingId,
    handleEdit,
    handleCloseEdit,
    handleOpenModal,
    handleCloseModal,
    goToPrevPage,
    goToNextPage,
  }
}
