"use client"

import { useState } from "react"
import Image from "next/image"
import { Plus, Edit2, Trash2, Loader2, Download } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useInventory } from "@/hooks/useInventory"
import AddProductModal from "./add-product-modal"
import EditProductModal from "./edit-product-modal"
import { CategoriesManager } from "./CategoriesManager"
import { SkeletonInventoryTable } from "./SkeletonInventoryTable"
import { IconButton } from "./icon-button"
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
import { exportService } from "@/services/export.service"

export default function InventoryTable() {
  const {
    items,
    loading,
    error,
    page,
    totalPages,
    paginated,
    perPage,
    showModal,
    editingProduct,
    updateProduct,
    deleteProduct,
    deletingId,
    handleEdit,
    handleCloseEdit,
    handleOpenModal,
    handleCloseModal,
    goToPrevPage,
    goToNextPage,
  } = useInventory()

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)

  if (loading) return <SkeletonInventoryTable />
  if (error) return <div className="p-6 text-red-500">{error}</div>

  return (
    <div className="w-full">
      <Tabs defaultValue="products">
        <TabsList className="mb-4">
          <TabsTrigger value="products">Produtos</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 w-full overflow-hidden">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 gap-3 sm:gap-0 border-b">
              <div>
                <h2 className="text-base sm:text-lg font-semibold">Inventário de produtos</h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Gerencie seus itens de estoque e níveis de inventário
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={exportService.products}
                  className="flex items-center gap-2 border border-gray-200 text-gray-700 rounded px-3 py-2 text-xs sm:text-sm hover:bg-gray-50"
                >
                  <Download size={14} /> Exportar CSV
                </button>
                <button
                  onClick={handleOpenModal}
                  className="flex items-center gap-2 bg-[#FF8901] text-white rounded px-3 py-2 text-xs sm:text-sm shadow hover:brightness-95"
                >
                  <Plus size={16} /> Adicionar Produto
                </button>
              </div>
            </div>

            {/* Tabela */}
            <div className="py-2 sm:py-4 overflow-x-auto">
              <table className="w-full table-fixed text-sm min-w-full sm:min-w-[700px]">
                <thead>
                  <tr className="text-xs text-gray-500 text-left border-b">
                    <th className="py-3 pl-3 sm:pl-4 w-[180px]">Produto</th>
                    <th className="py-3">Estoque</th>
                    <th className="py-3 hidden md:table-cell w-[200px]">Descrição</th>
                    <th className="py-3 pr-3 sm:pr-4 text-right">Valor</th>
                    <th className="py-3 pr-3 sm:pr-4 text-right">Ação</th>
                  </tr>
                </thead>

                <tbody>
                  {paginated.map((p) => (
                    <tr key={p.id} className="border-b last:border-b-0 hover:bg-gray-50">
                      <td className="py-3 pl-3 sm:pl-4 flex items-center gap-2">
                        <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center overflow-hidden shrink-0">
                          {p.image ? (
                            <Image
                              src={p.image}
                              alt={p.name}
                              width={40}
                              height={40}
                              className="object-cover"
                            />
                          ) : (
                            <div className="text-orange-500 font-bold">📦</div>
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <div className="font-medium text-gray-800 truncate">{p.name}</div>
                          <div className="text-xs text-gray-500 truncate">{p.stock}</div>
                        </div>
                      </td>

                      <td className="py-3">{p.stock}</td>
                      <td className="py-3 text-gray-600 text-xs hidden md:table-cell truncate">{p.description}</td>
                      <td className="py-3 text-right">{p.price} kz</td>
                      <td className="py-3 pr-3 sm:pr-4 text-right">
                        <div className="inline-flex items-center gap-1 sm:gap-2">
                          <IconButton title="Editar" Icon={Edit2} onClick={() => handleEdit(p)} />
                          <AlertDialog
                            open={pendingDeleteId === p.id}
                            onOpenChange={(open) => setPendingDeleteId(open ? p.id : null)}
                          >
                            <AlertDialogTrigger asChild>
                              <button
                                title="Remover"
                                className={`w-8 h-8 rounded flex items-center justify-center border border-red-100 text-red-600 hover:bg-red-50 ${deletingId === p.id ? "opacity-50 pointer-events-none" : ""}`}
                              >
                                {deletingId === p.id ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Trash2 size={14} />
                                )}
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remover Produto</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja remover <span className="font-semibold">{p.name}</span>? Esta ação não pode ser desfeita.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setPendingDeleteId(null)}>
                                  Cancelar
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={async () => {
                                    await deleteProduct(p.id)
                                    setPendingDeleteId(null)
                                  }}
                                  disabled={deletingId === p.id}
                                  className="bg-red-500 hover:bg-red-600"
                                >
                                  {deletingId === p.id ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> A remover...</>
                                  ) : (
                                    "Sim, remover"
                                  )}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {paginated.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-500 text-sm">
                        Nenhum produto encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-4 py-3 border-t gap-2 sm:gap-0">
              <p className="text-xs sm:text-sm text-gray-600">
                Mostrando{" "}
                <span className="font-medium">{(page - 1) * perPage + 1}</span> –{" "}
                <span className="font-medium">{Math.min(page * perPage, items.length)}</span>{" "}
                de <span className="font-medium">{items.length}</span>
              </p>

              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  onClick={goToPrevPage}
                  className="px-2 sm:px-3 py-1 rounded border text-xs sm:text-sm"
                >
                  ‹
                </button>
                <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm">{page}</span>
                <button
                  onClick={goToNextPage}
                  className="px-2 sm:px-3 py-1 rounded border text-xs sm:text-sm"
                >
                  ›
                </button>
              </div>
            </div>
          </div>

          {showModal && <AddProductModal onClose={handleCloseModal} />}

          {editingProduct && (
            <EditProductModal
              product={editingProduct}
              onClose={handleCloseEdit}
              onSubmit={(data) => updateProduct(editingProduct.id, data)}
            />
          )}
        </TabsContent>

        <TabsContent value="categories">
          <CategoriesManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}