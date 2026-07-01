"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle } from "lucide-react";

import { useMarketingPosts } from "@/components/marketing";
import type { MarketingPost } from "@/components/marketing/types";
import { CouponsManager } from "@/components/coupons/CouponsManager";

const NavActions = dynamic(
  () => import("@/components/nav-actions").then((m) => ({ default: m.NavActions })),
  { ssr: false }
);

const PostList = dynamic(
  () =>
    import("@/components/marketing/components/PostList").then(
      (m) => ({ default: m.PostList })
    ),
  { ssr: false }
);

const CreatePost = dynamic(
  () =>
    import("@/components/marketing/components/CreatePost").then(
      (m) => ({ default: m.CreatePost })
    ),
  { ssr: false }
);

const AddProductsModal = dynamic(
  () =>
    import("@/components/marketing/components/AddProductsModal").then(
      (m) => ({ default: m.AddProductsModal })
    ),
  { ssr: false }
);

const BulkSmsDialog = dynamic(
  () =>
    import("@/components/marketing/components/BulkSmsDialog").then(
      (m) => ({ default: m.BulkSmsDialog })
    ),
  { ssr: false }
);

export default function Marketing() {
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isEditPostOpen, setIsEditPostOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<MarketingPost | null>(null);
  const [addProductsMarketingId, setAddProductsMarketingId] = useState<string | null>(null);
  const [isBulkSmsOpen, setIsBulkSmsOpen] = useState(false);

  const { posts, isLoading, error, createPost, updatePost, deactivatePost, deletingId, deletePost } =
    useMarketingPosts();

  function handleAddProducts(marketingId: string) {
    setAddProductsMarketingId(marketingId);
  }

  function handleEdit(post: MarketingPost) {
    setEditingPost(post);
    setIsEditPostOpen(true);
  }

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-2 px-3">
        <div className="flex flex-1 items-center gap-2">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1">
                  Marketing
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <NavActions />
      </header>

      <div className="space-y-6 px-5 mb-5">
        <div className="flex items-center justify-between gap-4">
          <Tabs defaultValue="posts" className="w-full">
            <div className="flex items-center justify-between gap-4">
              <TabsList>
                <TabsTrigger value="posts">Marketing & Promoções</TabsTrigger>
                <TabsTrigger value="coupons">Cupões</TabsTrigger>
              </TabsList>

              <Button
                onClick={() => setIsBulkSmsOpen(true)}
                className="gap-2 bg-[#FF8901] hover:bg-[#e67b00] shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar SMS
              </Button>
            </div>

            <TabsContent value="posts" className="space-y-4 mt-6">
              {error && (
                <p className="text-sm text-red-500">
                  Erro ao carregar posts: {error.message}
                </p>
              )}
              <Suspense fallback={<div className="text-sm text-gray-500">A carregar posts...</div>}>
                <PostList
                  posts={posts}
                  isLoading={isLoading}
                  deletingId={deletingId}
                  onDelete={deletePost}
                  onEdit={handleEdit}
                  onDeactivate={deactivatePost}
                  onCreateNew={() => setIsCreatePostOpen(true)}
                  onAddProducts={handleAddProducts}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="coupons" className="space-y-4 mt-6">
              <CouponsManager />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Criar Novo Post</DialogTitle>
          </DialogHeader>
          <Suspense fallback={null}>
            <CreatePost
              onSubmit={async (data) => {
                await createPost(data);
                setIsCreatePostOpen(false);
              }}
              onCancel={() => setIsCreatePostOpen(false)}
            />
          </Suspense>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditPostOpen} onOpenChange={setIsEditPostOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Marketing</DialogTitle>
          </DialogHeader>
          <Suspense fallback={null}>
            <CreatePost
              initial={editingPost ? {
                title: editingPost.title,
                discount: editingPost.discount,
                startDate: editingPost.startDate,
                endDate: editingPost.endDate,
                cover: editingPost.cover,
              } : undefined}
              onSubmit={async (data) => {
                if (editingPost) {
                  await updatePost(editingPost.id, data);
                  setIsEditPostOpen(false);
                  setEditingPost(null);
                }
              }}
              onCancel={() => { setIsEditPostOpen(false); setEditingPost(null); }}
            />
          </Suspense>
        </DialogContent>
      </Dialog>

      <Suspense fallback={null}>
        <AddProductsModal
          marketingId={addProductsMarketingId}
          open={!!addProductsMarketingId}
          onClose={() => setAddProductsMarketingId(null)}
        />
      </Suspense>

      <Suspense fallback={null}>
        <BulkSmsDialog
          open={isBulkSmsOpen}
          onClose={() => setIsBulkSmsOpen(false)}
        />
      </Suspense>
    </>
  );
}
