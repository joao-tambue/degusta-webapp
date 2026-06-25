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
import { initialCampaigns } from "@/data/marketing-data";
import { Campaign } from "@/components/marketing/types";
import { CampaignList } from "@/components/marketing/components/CampaignList";
import { PostList } from "@/components/marketing/components/PostList";
import { CreatePost } from "@/components/marketing/components/CreatePost";
import { AddProductsModal } from "@/components/marketing/components/AddProductsModal";
import { BulkSmsDialog } from "@/components/marketing/components/BulkSmsDialog";
import { MessageCircle } from "lucide-react";

export default function Marketing() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [addProductsMarketingId, setAddProductsMarketingId] = useState<string | null>(null);
  const [isBulkSmsOpen, setIsBulkSmsOpen] = useState(false);


  const { posts, isLoading, error, createPost, deletingId, deletePost } =
    useMarketingPosts();

  function handleAddProducts(marketingId: string) {
   setAddProductsMarketingId(marketingId);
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
                <TabsTrigger value="campaigns">Campanhas</TabsTrigger>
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
                onCreateNew={() => setIsCreatePostOpen(true)}
                onAddProducts={handleAddProducts}
              />
            </TabsContent>

            <TabsContent value="campaigns" className="space-y-4 mt-6">
              <CampaignList
                campaigns={campaigns}
                onUpdate={(id, updates) =>
                  setCampaigns((prev) =>
                    prev.map((c) => (c.id === id ? { ...c, ...updates } : c)),
                  )
                }
              />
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
