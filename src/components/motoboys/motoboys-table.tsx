import { Motoboy } from "@/types/motoboy"
import { User, Phone, Hash, Edit3, Trash2 } from "lucide-react"

type Props = {
  data: Motoboy[]
  onEdit: (m: Motoboy) => void
  onDelete: (id: string) => void
}

export function MotoboysTable({ data, onEdit, onDelete }: Props) {
  return (
    <div className="p-4 overflow-x-auto">
      <table className="min-w-[700px] w-full text-sm">
        <thead>
          <tr className="text-xs text-gray-500 border-b bg-gray-50">
            <th className="py-3 pl-4 text-left">Nome</th>
            <th className="py-3 text-left">Telefone</th>
            <th className="py-3 text-left">Placa</th>
            <th className="py-3 text-center">Ações</th>
          </tr>
        </thead>

        <tbody>
          {data.map(m => (
            <tr key={m.id} className="border-b hover:bg-gray-50">
              <td className="py-4 pl-4 flex items-center gap-2">
                <User size={16} /> {m.name}
              </td>
              <td className="py-4 flex items-center gap-2">
                <Phone size={16} /> {m.phone_number}
              </td>
              <td className="py-4 flex items-center gap-2">
                <Hash size={16} /> {m.license_plate}
              </td>
              <td className="py-4 text-center">
                <div className="flex justify-center gap-3">
                  <button onClick={() => onEdit(m)}>
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => onDelete(m.id)}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}

            {data.length === 0 && (
                <tr> 
                    <td colSpan={4} className="py-8 text-center text-gray-500">
                        Nenhum motoboy encontrado.
                    </td>
                </tr>
            )}
        </tbody>
      </table>
    </div>
  )
}