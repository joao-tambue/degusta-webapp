import { useRef, useState } from "react"
import axios from "axios"
import { productsService } from "@/services/products.service"
import { notify } from "@/lib/notification"
import type { ProductFormData } from "@/components/products/types/product"

const INITIAL_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  imagePreview: "",
}

export function useAddProduct(onClose: () => void) {
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageClick = () => fileInputRef.current?.click()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setFormData((prev) => ({
      ...prev,
      imagePreview: URL.createObjectURL(file),
    }))
  }

  const handleSubmit = async () => {
    const { name, description, price, stock, category } = formData

    if (!name || !description || !price || !stock || !selectedFile) {
      notify.warning("Preencha todos os campos obrigatórios!")
      return
    }

    setLoading(true)
    try {
      await productsService.create({ name, description, price, stock, category, image: selectedFile })
      notify.success("Produto adicionado com sucesso!")
      onClose()
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error("Erro ao adicionar produto:", error.response?.data ?? error.message)
      } else if (error instanceof Error) {
        console.error("Erro ao adicionar produto:", error.message)
      } else {
        console.error("Erro ao adicionar produto:", error)
      }
      notify.error(error)
    } finally {
      setLoading(false)
    }
  }

  return {
    formData,
    loading,
    fileInputRef,
    handleChange,
    handleImageClick,
    handleImageChange,
    handleSubmit,
  }
}