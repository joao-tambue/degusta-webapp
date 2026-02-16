"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { Plus, Edit2, Trash2 } from "lucide-react"
import AddProductModal from "./add-produto/add-product-modal"
import api from "@/services/api"
import { SkeletonInventoryTable } from "../skeletons/SkeletonInventoryTable"
import type { Product } from "@/types/product"
import EditProductModal from "./_components/edit-product-modal"
import { IconButton } from "./_components/icon-button"

export default function InventoryTable() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const perPage = 8
  const totalPages = Math.ceil(items.length / perPage)
  const paginated = items.slice((page - 1) * perPage, page * perPage)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
          const response = await api.get("/get-products/")
          setItems(response.data)
        } catch (err: unknown) {
          console.error("Erro ao buscar produtos:", err)
          const message = err instanceof Error ? err.message : String(err)
          setError(message || "Falha ao carregar produtos.")
        } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [])

  useEffect(() => {
  const ws = new WebSocket("wss://degusta.onrender.com/ws/notifications/")

  ws.onopen = () => {
    console.log("🟢 WebSocket conectado")
  }

  ws.onclose = () => {
    console.log("🔴 WebSocket fechado")
  }

  ws.onerror = (err) => {
    console.error("WebSocket erro:", err)
  }

  ws.onmessage = (e) => {
    const data = JSON.parse(e.data)

    console.log("📩 WS:", data)

    // Produto criado
    if (data.event === "product_created") {
      setItems((prev) => {
        const exists = prev.find((p) => p.id === data.id)

        if (exists) return prev

        return [data, ...prev]
      })
    }

    // Produto atualizado
    if (data.event === "product_updated") {
      setItems((prev) =>
        prev.map((p) =>
          p.id === data.id ? { ...p, ...data } : p
        )
      )
    }

    // Produto removido
    if (data.event === "product_deleted") {
      setItems((prev) =>
        prev.filter((p) => p.id !== data.id)
      )
    }
  }

  return () => {
    ws.close()
  }
}, [])

useEffect(() => {
  let ws: WebSocket
  let timeout: NodeJS.Timeout

  const connect = () => {
    ws = new WebSocket("wss://degusta.onrender.com/ws/notifications/")

    ws.onopen = () => console.log("🟢 WS conectado")
    ws.onclose = () => {
      console.log("🔴 WS fechado, tentando reconectar em 3s")
      timeout = setTimeout(connect, 3000)
    }
    ws.onerror = (err) => console.error("WS erro:", err)
    ws.onmessage = (e) => console.log("📩 WS:", JSON.parse(e.data))
  }

  connect()

  return () => {
    ws.close()
    clearTimeout(timeout)
  }
}, [])


  if (loading) {
    return <SkeletonInventoryTable/>
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>
  }

  // Editar um produto
  const updateProduct = async (id: number, data: Partial<Product>) => {
    try {
      const response = await api.put(`/product/${id}/`, data)

      // Atualiza o item no estado sem refetch
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? response.data : item
        )
      )
    } catch (err) {
      console.error("Erro ao atualizar produto:", err)
      alert("Erro ao atualizar produto")
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
  }



  return (
    <div className="w-full">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 w-full overflow-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 gap-3 sm:gap-0 border-b">
          <div>
            <h2 className="text-base sm:text-lg font-semibold">Inventário de produtos</h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Gerencie seus itens de estoque e níveis de inventário
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-[#FF8901] text-white rounded px-3 py-2 text-xs sm:text-sm shadow hover:brightness-95"
            >
              <Plus size={16} /> Adicionar Produto
            </button>
          </div>
        </div>

        <div className="py-2 sm:py-4 overflow-x-auto">
          <table className="w-full table-fixed text-sm min-w-full sm:min-w-[700px]">
            <thead>
              <tr className="text-xs text-gray-500 text-left border-b">
                <th className="py-3 pl-3 sm:pl-4 w-[180px]">Produto</th>
                <th className="py-3">Estoque</th>
                <th className="py-3 hidden md:table-cell w-[200px]">Descrição</th>
                <th className="py-3 pr-3 sm:pr-4 text-right">Valor</th>
                <th className="py-3 pr-3 sm:pr-4 text-right">Ação</th>
              </tr>
            </thead>

            <tbody>
              {paginated.map((p) => (
                <tr
                  key={p.id}
                  className="border-b last:border-b-0 hover:bg-gray-50"
                >
                  <td className="py-3 pl-3 sm:pl-4 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                      {p.image ? (
                        <Image
                          src={p.image}
                          alt={p.name}
                          width={40}
                          height={40}
                          className="object-cover"
                        />
                      ) : (
                        <div className="text-orange-500 font-bold">📦</div>
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-medium text-gray-800 truncate">{p.name}</div>
                      <div className="text-xs text-gray-500 truncate">{p.slug}</div>
                    </div>
                  </td>

                  <td className="py-3">{p.stock}</td>
                  <td className="py-3 text-gray-600 text-xs hidden md:table-cell truncate">{p.description}</td>
                  <td className="py-3 text-right">{p.price} kz</td>
                  <td className="py-3 pr-3 sm:pr-4 text-right">
                    <div className="inline-flex items-center gap-1 sm:gap-2">
                      <IconButton title="Editar" Icon={Edit2} onClick={() => handleEdit(p)} />
                      <IconButton title="Remover" Icon={Trash2} danger />
                    </div>
                  </td>
                </tr>
              ))}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-gray-500 text-sm">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-4 py-3 border-t gap-2 sm:gap-0">
          <div className="text-xs sm:text-sm text-gray-600">
            Mostrando <span className="font-medium">{(page - 1) * perPage + 1}</span> -{" "}
            <span className="font-medium">{Math.min(page * perPage, items.length)}</span>{" "}
            de <span className="font-medium">{items.length}</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2 sm:px-3 py-1 rounded border text-xs sm:text-sm"
            >
              ‹
            </button>
            <div className="px-2 sm:px-3 py-1 text-xs sm:text-sm">{page}</div>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2 sm:px-3 py-1 rounded border text-xs sm:text-sm"
            >
              ›
            </button>
          </div>
        </div>

      </div>

      {showModal && <AddProductModal onClose={() => setShowModal(false)} />}
        {editingProduct && (
          <EditProductModal
            product={editingProduct}
            onClose={() => setEditingProduct(null)}
            onSubmit={(data) => updateProduct(editingProduct.id, data)}
          />
        )}

    </div>
  )
}