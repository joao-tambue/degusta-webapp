"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Plus, Trash2, Pencil, Loader2, ShieldCheck } from "lucide-react"
import { useRoles } from "@/hooks/useRoles"
import type { Role, Permission } from "@/services/roles.service"

export function RolesManager() {
  const { roles, permissions, isLoading, create, isCreating, update, isUpdating, remove, isRemoving, removingId } = useRoles()

  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [name, setName] = useState("")
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([])

  function resetForm() {
    setName("")
    setSelectedPermissions([])
  }

  function openCreate() {
    resetForm()
    setCreateOpen(true)
  }

  function openEdit(role: Role) {
    setEditingRole(role)
    setName(role.name)
    setSelectedPermissions(role.permissions.map((p) => p.id))
    setEditOpen(true)
  }

  function togglePermission(id: number) {
    setSelectedPermissions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    )
  }

  async function handleCreate() {
    if (!name.trim()) return
    await create({ name: name.trim().toUpperCase(), permission_ids: selectedPermissions })
    setCreateOpen(false)
    resetForm()
  }

  async function handleEdit() {
    if (!editingRole || !name.trim()) return
    await update({ id: editingRole.id, payload: { name: name.trim().toUpperCase(), permission_ids: selectedPermissions } })
    setEditOpen(false)
    setEditingRole(null)
    resetForm()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">
            Total: <span className="font-medium text-black">{roles.length}</span> roles
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-[#FF8901] hover:bg-[#e67700]">
          <Plus className="w-4 h-4" /> Nova Role
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded" />)}
        </div>
      ) : roles.length === 0 ? (
        <div className="bg-white rounded-lg border p-12 text-center text-gray-400 text-sm">
          Nenhuma role criada.
        </div>
      ) : (
        <div className="bg-white rounded-lg border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 text-left border-b">
                  <th className="py-3 pl-6">Nome</th>
                  <th className="py-3">Permissões</th>
                  <th className="py-3 pr-6 text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => {
                  const isDeletingThis = isRemoving && removingId === role.id
                  return (
                    <tr key={role.id} className={`border-b last:border-b-0 hover:bg-gray-50 ${isDeletingThis ? "opacity-50" : ""}`}>
                      <td className="py-3 pl-6 font-medium text-gray-800">{role.name}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.length === 0 ? (
                            <span className="text-gray-400 text-xs">Nenhuma</span>
                          ) : (
                            role.permissions.slice(0, 5).map((p) => (
                              <Badge key={p.id} variant="secondary" className="text-xs">
                                {p.name}
                              </Badge>
                            ))
                          )}
                          {role.permissions.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{role.permissions.length - 5}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-6 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(role)}>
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
                                <AlertDialogTitle>Remover role</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja remover a role &quot;{role.name}&quot;?
                                  Utilizadores com esta role ficarão sem role atribuída.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => remove(role.id)} className="bg-red-500 hover:bg-red-600">
                                  {isDeletingThis ? <Loader2 className="w-4 h-4 animate-spin" /> : "Remover"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialog Criar */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Criar Nova Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nome da Role</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: DELIVERY_MANAGER" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissões</label>
              {permissions.length === 0 ? (
                <p className="text-sm text-gray-400">Nenhuma permissão disponível.</p>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-1 border rounded-lg p-2">
                  {permissions.map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(perm.id)}
                        onChange={() => togglePermission(perm.id)}
                        className="accent-[#FF8901]"
                      />
                      <div>
                        <p className="text-sm font-medium">{perm.name}</p>
                        {perm.description && (
                          <p className="text-xs text-gray-400">{perm.description}</p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={isCreating || !name.trim()} className="bg-[#FF8901] hover:bg-[#e67700]">
              {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Editar */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Nome da Role</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: DELIVERY_MANAGER" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Permissões</label>
              {permissions.length === 0 ? (
                <p className="text-sm text-gray-400">Nenhuma permissão disponível.</p>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-1 border rounded-lg p-2">
                  {permissions.map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(perm.id)}
                        onChange={() => togglePermission(perm.id)}
                        className="accent-[#FF8901]"
                      />
                      <div>
                        <p className="text-sm font-medium">{perm.name}</p>
                        {perm.description && (
                          <p className="text-xs text-gray-400">{perm.description}</p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setEditOpen(false); setEditingRole(null); }}>Cancelar</Button>
            <Button onClick={handleEdit} disabled={isUpdating || !name.trim()} className="bg-[#FF8901] hover:bg-[#e67700]">
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
