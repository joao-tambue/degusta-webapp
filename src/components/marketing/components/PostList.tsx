import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Calendar,
  Percent,
  Trash2,
  PackagePlus,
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
  onCreateNew: () => void;
  onDelete: (id: string) => void;
  onAddProducts: (marketingId: string) => void;
}

export function PostList({
  posts,
  isLoading,
  onCreateNew,
  onDelete,
  onAddProducts,
}: PostListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <MarketingPostSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (!posts.length) {
    return (
      <Card className="p-12 text-center space-y-4">
        <p className="text-gray-500">
          Nenhum marketing foi criado ainda.
        </p>

        <Button
          onClick={onCreateNew}
          className="gap-2 bg-[#FF8901] hover:bg-[#e67b00]"
        >
          <Plus className="w-4 h-4" />
          Criar Novo Marketing
        </Button>
      </Card>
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
                  Adicionar Produtos
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-red-600 hover:bg-red-50">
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
                      <AlertDialogCancel>
                        Cancelar
                      </AlertDialogCancel>

                      <AlertDialogAction
                        onClick={() => onDelete(post.id)}
                        className="bg-red-500 hover:bg-red-600"
                      >
                        Excluir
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