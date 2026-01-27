import { useState } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { CreateMarketingPostDTO } from '@/types/marketing'
import toast from 'react-hot-toast'

interface CreatePostProps {
  onSubmit: (data: CreateMarketingPostDTO) => Promise<void>
  onCancel: () => void
}

export function CreatePost({ onSubmit, onCancel }: CreatePostProps) {
  const [title, setTitle] = useState('')
  const [cover, setCover] = useState<File | null>(null)
  const [discount, setDiscount] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    try {
      setLoading(true)

      const payload: CreateMarketingPostDTO = {
        title: title || undefined,
        cover: cover || undefined,
        discount_percent: discount
          ? Number(discount)
          : undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined
      }

      await onSubmit(payload)

      toast.success('Post criado com sucesso 🎉')

      // 🧼 reset do form
      setTitle('')
      setCover(null)
      setDiscount('')
      setStartDate('')
      setEndDate('')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao criar o post 😢')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-gray-900 mb-1">
          Criar Novo Post
        </h3>
        <p className="text-gray-600">
          Preencha os dados do post promocional
        </p>
      </div>

      <div className="space-y-2">
        <Label>Título</Label>
        <Input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Halloween"
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label>Imagem de Capa</Label>
        <Input
          type="file"
          accept="image/*"
          disabled={loading}
          onChange={e =>
            setCover(e.target.files?.[0] ?? null)
          }
        />
      </div>

      <div className="space-y-2">
        <Label>Desconto (%)</Label>
        <Input
          type="number"
          min={0}
          max={100}
          value={discount}
          disabled={loading}
          onChange={e => setDiscount(e.target.value)}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Data Início</Label>
          <Input
            type="date"
            value={startDate}
            disabled={loading}
            onChange={e => setStartDate(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Data Fim</Label>
          <Input
            type="date"
            value={endDate}
            disabled={loading}
            onChange={e => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          className="flex-1 bg-[#FF8901] hover:bg-[#FF8901]"
          disabled={loading}
        >
          {loading ? 'Criando...' : 'Criar Post'}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
