"use client"

import { useEffect, useRef, useState } from "react"
import { MoreVertical, Edit3, Trash2, Send } from "lucide-react"
import { Motoboy } from "@/modules/super-admin/motoboy/types/motoboy"

type ActionsMenuProps = {
  motoboy: Motoboy
  onEdit: (m: Motoboy) => void
  onDelete: (id: string) => void
}

export function ActionsMenu({ motoboy, onEdit, onDelete }: ActionsMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div ref={ref} className="relative">
      {/* <button
        onClick={() => setOpen(prev => !prev)}
        className="p-2 rounded hover:bg-gray-100"
      >
        <MoreVertical size={18} className="text-gray-500" />
      </button> */}

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-40 rounded-md border bg-white shadow-lg">
          <button
            onClick={() => {
              onEdit(motoboy)
              setOpen(false)
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
          >
            <Edit3 size={16} />
            Editar
          </button>

          <button
            onClick={() => {
              onDelete(motoboy.id)
              setOpen(false)
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
          >
            <Trash2 size={16} />
            Deletar
          </button>

          <button
            onClick={() => {
              // aqui depois ligas com a lógica real de SMS
              console.log("Enviar SMS para", motoboy.phone_number)
              setOpen(false)
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
          >
            <Send size={16} />
            Enviar SMS
          </button>
        </div>
      )}
    </div>
  )
}