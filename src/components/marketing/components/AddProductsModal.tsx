"use client";

import { useEffect, useState } from "react";
import { Loader2, PackagePlus, Search } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { notify } from "@/lib/notification";
import { productsService } from "@/services/products.service";
import { Product } from "@/components/products/types/product";
import { marketingService } from "@/services/marketing.service";

interface AddProductsModalProps {
  marketingId: string | null;
  open: boolean;
  onClose: () => void;
}

export function AddProductsModal({
  marketingId,
  open,
  onClose,
}: AddProductsModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Carrega produtos ao abrir o modal
  useEffect(() => {
    if (!open) return;

    async function fetchProducts() {
      try {
        setLoadingProducts(true);
        const data = await productsService.getAll();
        setProducts(data);
      } catch {
        notify.error("Erro ao carregar produtos.");
      } finally {
        setLoadingProducts(false);
      }
    }

    fetchProducts();

    // Limpa seleção ao abrir
    setSelected([]);
    setSearch("");
  }, [open]);

  function toggleProduct(id: number) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  async function handleSubmit() {
    if (!marketingId) return;

    if (selected.length === 0) {
      notify.error("Seleciona pelo menos um produto.");
      return;
    }

    try {
      setSubmitting(true);
      await marketingService.addProducts(marketingId, selected);
      notify.success("Produtos adicionados com sucesso!");
      onClose();
    } catch {
      notify.error("Erro ao adicionar produtos.");
    } finally {
      setSubmitting(false);
    }
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-[#FF8901]" />
            Adicionar Produtos à Campanha
          </DialogTitle>
        </DialogHeader>

        {/* Pesquisa */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Pesquisar produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10"
            disabled={loadingProducts}
          />
        </div>

        {/* Lista de produtos */}
        <div className="min-h-[200px] max-h-[340px] overflow-y-auto space-y-1 pr-1">
          {loadingProducts ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-6 h-6 animate-spin text-[#FF8901]" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-10">
              Nenhum produto encontrado.
            </p>
          ) : (
            filtered.map((product) => (
              <label
                key={product.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Checkbox
                  checked={selected.includes(Number(product.id))}
                  onCheckedChange={() => toggleProduct(Number(product.id))}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {product.name}
                  </p>
                  {product.price !== undefined && (
                    <p className="text-xs text-gray-400">
                      {Number(product.price).toLocaleString("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </p>
                  )}
                </div>
              </label>
            ))
          )}
        </div>

        {/* Rodapé */}
        <DialogFooter className="gap-2">
          <p className="text-sm text-gray-500 flex-1 self-center">
            {selected.length} produto(s) selecionado(s)
          </p>

          <Button
            variant="outline"
            onClick={onClose}
            disabled={submitting}
          >
            Cancelar
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={submitting || selected.length === 0}
            className="bg-[#FF8901] hover:bg-[#e67b00] min-w-[120px]"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Adicionar"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}