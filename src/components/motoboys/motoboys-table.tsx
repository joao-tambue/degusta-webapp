import { Motoboy } from "@/types/motoboy"
import {
  User,
  Phone,
  Hash,
  Edit3,
  Trash2,
  Send,
  MoreVertical,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = {
  data: Motoboy[]
  onEdit: (motoboy: Motoboy) => void
  onDelete: (id: string) => void
  onSendOrder: (motoboyId: string) => void
}

export function MotoboysTable({
  data,
  onEdit,
  onDelete,
  onSendOrder,
}: Props) {
  const [openMotoboyId, setOpenMotoboyId] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpenMotoboyId(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="px-4 pt-4 pb-32 overflow-x-auto">
      <table className="min-w-[700px] w-full text-sm">
        <thead>
          <tr className="text-gray-500 border-b bg-gray-50">
            <th className="py-3 text-left px-4">Nome</th>
            <th className="py-3 text-left">Telefone</th>
            <th className="py-3 text-left">Placa</th>
            <th className="py-3 text-right px-4">Ações</th>
          </tr>
        </thead>

        <tbody className="w-full">
          {data.map(m => (
            <tr
              key={m.id}
              className="w-full border-b hover:bg-gray-50 relative flex justify-between items-center"
            >
              <td className="py-4 px-4 flex gap-2">
                <User size={16} /> {m.name}
              </td>

              <td className="py-4 flex gap-2">
                <Phone size={16} /> {m.phone_number}
              </td>

              <td className="py-4 flex gap-2">
                <Hash size={16} /> {m.license_plate}
              </td>

              <td className="py-4 px-4">
                <button
                  onClick={() =>
                    setOpenMotoboyId(
                      openMotoboyId === m.id ? null : m.id
                    )
                  }
                  className="p-2 rounded hover:bg-gray-100"
                >
                  <MoreVertical size={18} />
                </button>

                {openMotoboyId === m.id && (
                  <div
                    ref={ref}
                    className="absolute right-4 mt-2 w-44 rounded-md border bg-white shadow-lg z-50"
                  >
                    <button
                      onClick={() => {
                        onEdit(m)
                        setOpenMotoboyId(null)
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                      <Edit3 size={16} />
                      Editar
                    </button>

                    <button
                      onClick={() => {
                        onDelete(m.id)
                        setOpenMotoboyId(null)
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                    >
                      <Trash2 size={16} />
                      Deletar
                    </button>

                    <button
                      onClick={() => {
                        onSendOrder(m.id)
                        setOpenMotoboyId(null)
                        console.log("mensagem enviada para:", m.id)
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
                    >
                      <Send size={16} />
                      Enviar SMS
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}

          {data.length === 0 && (
            <tr>
              <td
                colSpan={4}
                className="py-8 text-center text-gray-500"
              >
                Nenhum motoboy encontrado.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
