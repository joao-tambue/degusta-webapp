import { useEffect, useState } from "react"
import { MotoboysService, OrdersService } from "@/modules/super-admin/motoboy/services/motoboys.service"
import { Motoboy } from "@/modules/super-admin/motoboy/types/motoboy"
import toast from "react-hot-toast"

export function useMotoboys(orderId: number) {
  const [motoboys, setMotoboys] = useState<Motoboy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchMotoboys() {
    try {
      setLoading(true)
      const data = await MotoboysService.getAll()
      setMotoboys(data)
    } catch {
      setError("Falha ao carregar lista de motoboys")
    } finally {
      setLoading(false)
    }
  }

  async function deleteMotoboy(id: string) {
    if (!confirm("Tens certeza que desejas excluir este motoboy?")) return

    await MotoboysService.delete(id)
    setMotoboys(prev => prev.filter(m => m.id !== id))
  }

  async function sendOrderToMotoboy(motoboyId: string, onSuccess?: () => void) {
    try {
      await OrdersService.sendToCourier(orderId, motoboyId)
      toast.success("Pedido enviado ao motoboy com sucesso 🚀")

      onSuccess?.() // 👈 chama advance depois
    } catch {
      toast.error("Erro ao enviar pedido para o motoboy")
    }
  }
  useEffect(() => {
    fetchMotoboys()
  }, [])

  return {
    motoboys,
    loading,
    error,
    refetch: fetchMotoboys,
    deleteMotoboy,
    sendOrderToMotoboy,
  }
}
