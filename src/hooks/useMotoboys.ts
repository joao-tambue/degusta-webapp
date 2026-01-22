import { useEffect, useState } from "react"
import { MotoboysService } from "@/services/motoboys.service"
import { Motoboy } from "@/types/motoboy"

export function useMotoboys() {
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

  useEffect(() => {
    fetchMotoboys()
  }, [])

  return {
    motoboys,
    loading,
    error,
    refetch: fetchMotoboys,
    deleteMotoboy,
  }
}