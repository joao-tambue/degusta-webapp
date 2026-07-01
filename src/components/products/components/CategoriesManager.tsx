"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Trash2, Pencil, Loader2 } from "lucide-react"
import { useCategories } from "@/hooks/useCategories"
import { Skeleton } from "@/components/ui/skeleton"

export function CategoriesManager() {
  const { categories, isLoading, create, isCreating, update, isUpdating, remove, isRemoving } = useCategories()
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [name, setName] = useState("")

  async function handleCreate() {
    if (!name.trim()) return
    await create({ name: name.trim() })
    setName("")
    setOpen(false)
  }

  function openEdit(id: number, currentName: string) {
    setEditingId(id)
    setName(currentName)
    setEditOpen(true)
  }

  async function handleEdit() {
    if (!editingId || !name.trim()) return
    await update({ id: editingId, payload: { name: name.trim() } })
    setEditOpen(false)
    setEditingId(null)
    setName("")
  }

  return (
    <div className="bg-white rounded-lg border border-gray-100">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Categorias</h2>
          <p className="text-sm text-gray-500">Gerencie as categorias dos produtos</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2 bg-[#FF8901] hover:bg-[#e67b00]">
          <Plus className="w-4 h-4" /> Nova Categoria
        </Button>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded" />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-sm">Nenhuma categoria criada.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 text-left border-b">
                <th className="py-3 pl-6">ID</th>
                <th className="py-3">Nome</th>
                <th className="py-3 pr-6 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b last:border-b-0 hover:bg-gray-50">
                  <td className="py-3 pl-6 text-gray-500">{cat.id}</td>
                  <td className="py-3 font-medium text-gray-800">{cat.name}</td>
                  <td className="py-3 pr-6 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(cat.id, cat.name)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover categoria</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover a categoria &quot;{cat.name}&quot;?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove(cat.id)} className="bg-red-500 hover:bg-red-600">
                              {isRemoving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Remover"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nova Categoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nome</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Pizzas" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={isCreating || !name.trim()} className="bg-[#FF8901] hover:bg-[#e67b00]">
              {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Editar Categoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nome</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Pizzas" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setEditOpen(false); setEditingId(null); }}>Cancelar</Button>
            <Button onClick={handleEdit} disabled={isUpdating || !name.trim()} className="bg-[#FF8901] hover:bg-[#e67b00]">
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
