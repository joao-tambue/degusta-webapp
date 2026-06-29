import { useEffect, useState } from "react"
import { MotoboysService, OrdersService } from "@/services/motoboys.service"
import { Motoboy } from "@/components/motoboy/types/motoboy"
import { notify } from "@/lib/notification"

export function useMotoboys(orderId: number) {
  const [motoboys, setMotoboys] = useState<Motoboy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchMotoboys() {
    try {
      setLoading(true)
      const data = await MotoboysService.getAll()
      setMotoboys(data)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number } };
      if (axiosErr?.response?.status !== 403) {
        setError("Falha ao carregar lista de motoboys")
      }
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
      notify.success("Pedido enviado ao motoboy com sucesso 🚀")

      onSuccess?.() // 👈 chama advance depois
    } catch (error) {
      notify.error(error)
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
