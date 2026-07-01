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
import { Plus, Trash2, Copy, Pencil, Loader2 } from "lucide-react"
import { useCoupons } from "@/hooks/useCoupons"
import { Skeleton } from "@/components/ui/skeleton"
import { notify } from "@/lib/notification"
import type { Coupon } from "@/services/coupons.service"

export function CouponsManager() {
  const { coupons, isLoading, create, isCreating, update, isUpdating, remove, isRemoving } = useCoupons()
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
  const [code, setCode] = useState("")
  const [discount, setDiscount] = useState("")
  const [expiresAt, setExpiresAt] = useState("")
  const [maxUses, setMaxUses] = useState("100")

  async function handleCreate() {
    if (!code.trim() || !discount || !expiresAt) return
    await create({
      code: code.trim().toUpperCase(),
      discount_percent: Number(discount),
      expires_at: new Date(expiresAt).toISOString(),
      max_uses: Number(maxUses),
    })
    setCode("")
    setDiscount("")
    setExpiresAt("")
    setMaxUses("100")
    setOpen(false)
  }

  function openEdit(coupon: Coupon) {
    setEditingCoupon(coupon)
    setCode(coupon.code)
    setDiscount(String(coupon.discount_percent))
    setMaxUses(String(coupon.max_uses))
    setExpiresAt(new Date(coupon.expires_at).toISOString().slice(0, 16))
    setEditOpen(true)
  }

  async function handleEdit() {
    if (!editingCoupon || !code.trim() || !discount || !expiresAt) return
    await update({
      id: editingCoupon.id,
      payload: {
        code: code.trim().toUpperCase(),
        discount_percent: Number(discount),
        max_uses: Number(maxUses),
        expires_at: new Date(expiresAt).toISOString(),
      },
    })
    setEditOpen(false)
    setEditingCoupon(null)
    setCode("")
    setDiscount("")
    setExpiresAt("")
    setMaxUses("100")
  }

  function copyCode(c: string) {
    navigator.clipboard.writeText(c)
    notify.success("Código copiado!")
  }

  return (
    <div className="bg-white rounded-lg border border-gray-100">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-lg font-semibold">Cupões de Desconto</h2>
          <p className="text-sm text-gray-500">Gerencie os códigos promocionais</p>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2 bg-[#FF8901] hover:bg-[#e67b00]">
          <Plus className="w-4 h-4" /> Novo Cupão
        </Button>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded" />)}
        </div>
      ) : coupons.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-sm">Nenhum cupão criado.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 text-left border-b">
                <th className="py-3 pl-6">Código</th>
                <th className="py-3">Desconto</th>
                <th className="py-3">Usos</th>
                <th className="py-3">Expira em</th>
                <th className="py-3">Público</th>
                <th className="py-3 pr-6 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} className="border-b last:border-b-0 hover:bg-gray-50">
                  <td className="py-3 pl-6 font-mono font-medium text-gray-800">{c.code}</td>
                  <td className="py-3 text-green-600 font-medium">{c.discount_percent}%</td>
                  <td className="py-3 text-gray-600">{c.current_uses}/{c.max_uses}</td>
                  <td className="py-3 text-gray-500">
                    {new Date(c.expires_at).toLocaleDateString("pt-PT")}
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${c.is_public ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                      {c.is_public ? "Público" : "Privado"}
                    </span>
                  </td>
                  <td className="py-3 pr-6 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(c)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyCode(c.code)}>
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:bg-red-50">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover cupão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover o cupão &quot;{c.code}&quot;?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => remove(c.id)} className="bg-red-500 hover:bg-red-600">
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
            <DialogTitle>Novo Cupão</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Código</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ex: VERAO10" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Desconto (%)</label>
              <Input type="number" min={0} max={100} value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Usos máximos</label>
              <Input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Expira em</label>
              <Input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={handleCreate} disabled={isCreating || !code.trim() || !discount || !expiresAt} className="bg-[#FF8901] hover:bg-[#e67b00]">
              {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Editar Cupão</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Código</label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ex: VERAO10" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Desconto (%)</label>
              <Input type="number" min={0} max={100} value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Usos máximos</label>
              <Input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Expira em</label>
              <Input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => { setEditOpen(false); setEditingCoupon(null); }}>Cancelar</Button>
            <Button onClick={handleEdit} disabled={isUpdating || !code.trim() || !discount || !expiresAt} className="bg-[#FF8901] hover:bg-[#e67b00]">
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
