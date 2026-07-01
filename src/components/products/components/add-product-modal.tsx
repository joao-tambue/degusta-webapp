"use client"

import Image from "next/image"
import { X, Upload } from "lucide-react"
import { Input } from "./input"
import { ModalProps } from "@/types/interfaces"
import { useAddProduct } from "@/hooks/useAddProduct"
import { useCategories } from "@/hooks/useCategories"

export default function AddProductModal({ onClose }: ModalProps) {
  const {
    formData,
    loading,
    fileInputRef,
    handleChange,
    handleImageClick,
    handleImageChange,
    handleSubmit,
  } = useAddProduct(onClose)
  const { categories } = useCategories()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-[820px] max-h-[95vh] overflow-y-auto rounded-lg shadow-lg relative animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Adicionar Novo Produto</h2>
          <button onClick={onClose}>
            <X size={20} className="text-gray-500 hover:text-red-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">

          {/* Upload de imagem */}
          <div>
            <label className="block text-sm font-medium mb-1">Imagem do Produto</label>

            <div
              onClick={handleImageClick}
              className="border-2 border-dashed border-gray-300 rounded-md h-32 flex items-center justify-center text-sm text-gray-500 cursor-pointer hover:bg-gray-50"
            >
              <Upload size={20} className="mr-2 text-orange-500" />
              Enviar uma imagem ou arraste e solte
            </div>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF até 5MB</p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

            {formData.imagePreview && (
              <div className="mt-3">
                <Image
                  src={formData.imagePreview}
                  alt="preview"
                  width={128}
                  height={128}
                  className="object-cover rounded-md border"
                />
              </div>
            )}
          </div>

          {/* Campos */}
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Preço de Venda *"
              prefix="Kz"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleChange}
            />
            <Input
              label="Quantidade *"
              name="stock"
              type="number"
              value={formData.stock}
              onChange={handleChange}
            />
            <Input
              label="Nome do Produto *"
              name="name"
              placeholder="Ex: Massa, arroz"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Descrição *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm"
              rows={2}
              placeholder="Descreva detalhes sobre o produto"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Categoria</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full border rounded-md px-3 py-2 text-sm bg-white"
            >
              <option value="">Selecionar categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-sky-600 text-white rounded hover:brightness-95 disabled:opacity-60"
          >
            {loading ? "..." : "Salvar produto"}
          </button>
        </div>

      </div>
    </div>
  )
}