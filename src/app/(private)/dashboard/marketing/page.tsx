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
import { initialCampaigns } from "@/data/marketing-data";
import type { Campaign } from "@/components/marketing/types";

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

const CampaignList = dynamic(
  () =>
    import("@/components/marketing/components/CampaignList").then(
      (m) => ({ default: m.CampaignList })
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
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [addProductsMarketingId, setAddProductsMarketingId] = useState<
    string | null
  >(null);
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
                <TabsTrigger value="posts">
                  Marketing & Promoções
                </TabsTrigger>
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
              <Suspense fallback={<div className="text-sm text-gray-500">A carregar posts...</div>}>
                <PostList
                  posts={posts}
                  isLoading={isLoading}
                  deletingId={deletingId}
                  onDelete={deletePost}
                  onCreateNew={() => setIsCreatePostOpen(true)}
                  onAddProducts={handleAddProducts}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="campaigns" className="space-y-4 mt-6">
              <Suspense fallback={<div className="text-sm text-gray-500">A carregar campanhas...</div>}>
                <CampaignList
                  campaigns={campaigns}
                  onUpdate={(id, updates) =>
                    setCampaigns((prev) =>
                      prev.map((c) =>
                        c.id === id ? { ...c, ...updates } : c
                      )
                    )
                  }
                />
              </Suspense>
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
