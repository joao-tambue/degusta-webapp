"use client";

import { useState } from "react";
import { NavActions } from "@/components/nav-actions";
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

import { useMarketingPosts } from "@/components/marketing";
import { PostList } from "@/components/marketing/components/PostList";
import { CreatePost } from "@/components/marketing/components/CreatePost";
import { AddProductsModal } from "@/components/marketing/components/AddProductsModal";
import { BulkSmsDialog } from "@/components/marketing/components/BulkSmsDialog";
import { CouponsManager } from "@/components/coupons/CouponsManager";
import type { MarketingPost } from "@/components/marketing/types";
import { MessageCircle } from "lucide-react";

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
          <CreatePost
            onSubmit={async (data) => {
              await createPost(data);
              setIsCreatePostOpen(false);
            }}
            onCancel={() => setIsCreatePostOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEditPostOpen} onOpenChange={setIsEditPostOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Marketing</DialogTitle>
          </DialogHeader>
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
        </DialogContent>
      </Dialog>

      <AddProductsModal
        marketingId={addProductsMarketingId}
        open={!!addProductsMarketingId}
        onClose={() => setAddProductsMarketingId(null)}
      />

      <BulkSmsDialog
        open={isBulkSmsOpen}
        onClose={() => setIsBulkSmsOpen(false)}
      />
      
    </>
  );
}
