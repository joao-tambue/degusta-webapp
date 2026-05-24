"use client"

import React, { useState } from "react"
import type { Product } from "@/components/products/types/product"
import { notify } from "@/lib/notification"

type Props = {
  product: Product
  onClose: () => void
  onSubmit: (data: Partial<Product>) => Promise<void>
}

export default function EditProductModal({ product, onClose, onSubmit }: Props) {
  const [form, setForm] = useState({
    name: product.name,
    price: product.price,
    stock: product.stock,
    description: product.description ?? "",
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        price: Number(form.price),
        stock: parseInt(String(form.stock), 10),
      })
      onClose()
    } catch (error) {
      notify.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full max-w-md rounded-lg p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold">Editar Produto</h2>

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Nome"
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Preço"
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          name="stock"
          type="number"
          value={form.stock}
          onChange={handleChange}
          placeholder="Estoque"
          className="w-full border rounded px-3 py-2"
          required
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Descrição"
          className="w-full border rounded px-3 py-2"
        />

        <div className="flex justify-end gap-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border rounded"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-sm bg-[#FF8901] text-white rounded disabled:opacity-60"
          >
            {loading ? "salvvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  )
}