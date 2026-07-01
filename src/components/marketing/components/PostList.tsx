import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Calendar,
  Percent,
  Trash2,
  PackagePlus,
  Pencil,
  Power,
  Loader2,
} from "lucide-react";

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
} from "@/components/ui/alert-dialog";

import { MarketingPostSkeleton } from "@/components/skeletons/MarketingPostSkeleton";

import Image from "next/image";

import { MarketingPost } from "../types";

interface PostListProps {
  posts: MarketingPost[];
  isLoading: boolean;
  deletingId: string | null;
  onCreateNew: () => void;
  onDelete: (id: string) => Promise<void>;
  onEdit: (post: MarketingPost) => void;
  onDeactivate: (id: string) => Promise<void>;
  onAddProducts: (marketingId: string) => void;
}

export function PostList({
  posts,
  isLoading,
  deletingId,
  onCreateNew,
  onDelete,
  onEdit,
  onDeactivate,
  onAddProducts,
}: PostListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <MarketingPostSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (!posts.length) {
  return (
    <div className="flex items-center justify-center min-h-[65vh] px-4">
        <div className="flex flex-col items-center text-center p-10">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-orange-50 mb-6">
            <PackagePlus className="w-10 h-10 text-[#FF8901]" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900">
              Nenhum marketing criado
            </h3>

            <p className="text-sm text-gray-500 leading-relaxed max-w-sm">
              Crie campanhas promocionais para destacar produtos,
              aumentar conversões e impulsionar as vendas da sua
              loja.
            </p>
          </div>

          <Button
            onClick={onCreateNew}
            className="mt-8 h-11 px-6 gap-2 bg-[#FF8901] hover:bg-[#e67b00]"
          >
            <Plus className="w-4 h-4" />
            Criar Novo Marketing
          </Button>
        </div>
    </div>
  );
}

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-gray-600 font-medium">
          Total: {posts.length} marketing(s)
        </p>

        <Button
          onClick={onCreateNew}
          className="gap-2 bg-[#FF8901] hover:bg-[#e67b00]"
        >
          <Plus className="w-4 h-4" />
          Criar Novo Marketing
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Card
            key={post.id}
            className="overflow-hidden border border-gray-200 p-5  gap-0 shadow-sm hover:shadow-md transition-shadow"
          >
            {post.cover && (
              <div className="relative w-full h-52 rounded-md overflow-hidden">
                <Image
                  src={post.cover}
                  alt={post.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw,
                         (max-width: 1200px) 50vw,
                         33vw"
                />
              </div>
            )}

            <div className="space-y-4 pt-5">
              <div className="space-y-2">
                <h4 className="text-lg font-semibold text-gray-900 line-clamp-1">
                  {post.title}
                </h4>

                {post.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {post.description}
                  </p>
                )}
              </div>

              {post.discount && (
                <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                  <Percent className="w-4 h-4" />
                  <span>{post.discount}% de desconto</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Calendar className="w-4 h-4" />

                <span>
                  {new Date(post.startDate).toLocaleDateString("pt-PT")} –{" "}
                  {new Date(post.endDate).toLocaleDateString("pt-PT")}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t">
                <Button
                  onClick={() => onAddProducts(post.id)}
                  className="flex-1 gap-2 bg-[#FF8901] hover:bg-[#e67b00]"
                >
                  <PackagePlus className="w-4 h-4" />
                  Produtos
                </Button>

                <Button variant="ghost" size="icon" onClick={() => onEdit(post)}>
                  <Pencil className="w-4 h-4 text-gray-600" />
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={deletingId === post.id}>
                      <Power className="w-4 h-4 text-yellow-600" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Desativar Marketing</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja desativar este marketing?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={deletingId === post.id}>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDeactivate(post.id)} className="bg-yellow-500 hover:bg-yellow-600">
                        Desativar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={deletingId === post.id} className="text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </AlertDialogTrigger>

                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Excluir Marketing
                      </AlertDialogTitle>

                      <AlertDialogDescription>
                        Tem certeza que deseja excluir este marketing?
                        Esta ação não poderá ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={deletingId === post.id}>
                        Cancelar
                      </AlertDialogCancel>

                      <AlertDialogAction
                        onClick={() => onDelete(post.id)}
                        disabled={deletingId === post.id}
                        className="bg-red-500 hover:bg-red-600 min-w-[110px]"
                      >
                        {deletingId === post.id ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                          </>
                        ) : (
                          "Excluir"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}