"use client"

import { useState } from "react"
import { Plus, Edit2, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useCategories } from "@/hooks/useCategories"
import { Skeleton } from "@/components/ui/skeleton"

export function CategoriesManager() {
  const { categories, isLoading, create, isCreating, remove, isRemoving } = useCategories()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  async function handleCreate() {
    if (!name.trim()) return
    await create({ name: name.trim(), description: description.trim() || undefined })
    setName("")
    setDescription("")
    setOpen(false)
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded" />
        ))}
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold">Categorias</h3>
        <Button onClick={() => setOpen(true)} className="gap-2 bg-[#FF8901] hover:bg-[#e67b00]">
          <Plus className="w-4 h-4" />
          Nova
        </Button>
      </div>

      {categories.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">Nenhuma categoria criada.</p>
      ) : (
        <div className="space-y-2">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{cat.name}</p>
                {cat.description && (
                  <p className="text-xs text-gray-500 truncate">{cat.description}</p>
                )}
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:bg-red-50 h-8 w-8">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remover categoria</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja remover &quot;{cat.name}&quot;?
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
          ))}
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
            <div className="space-y-1">
              <label className="text-sm font-medium">Descrição (opcional)</label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Categoria para..." />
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
    </div>
  )
}
