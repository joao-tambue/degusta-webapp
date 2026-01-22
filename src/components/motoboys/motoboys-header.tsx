import { Plus } from "lucide-react"

type Props = {
  onAdd: () => void
}

export function MotoboysHeader({ onAdd }: Props) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b">
      <div>
        <h2 className="text-lg font-semibold">Motoboys Cadastrados</h2>
        <p className="text-sm text-gray-500">
          Lista dos entregadores ativos na plataforma
        </p>
      </div>

      <button
        onClick={onAdd}
        className="flex items-center gap-2 bg-[#FF8901] text-white rounded px-3 py-1.5 text-sm shadow"
      >
        <Plus size={16} /> Adicionar Motoboy
      </button>
    </div>
  )
}