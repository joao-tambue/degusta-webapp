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
import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useMarketingPosts } from "@/modules/super-admin/marketing";
import { initialCampaigns } from "@/modules/super-admin/data/marketing-data";
import { Campaign } from "@/modules/super-admin/marketing/types";
import { CampaignList } from "@/modules/super-admin/marketing/components/CampaignList";
import { PostList } from "@/modules/super-admin/marketing/components/PostList";
import { CreatePost } from "@/modules/super-admin/marketing/components/CreatePost";

// ← importação única do barrel do módulo

export default function Marketing() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const { posts, isLoading, error, createPost, updateStatus, deletePost } =
    useMarketingPosts();

  return (
    <SidebarInset className="bg-[#F8F8F8]">
      <header className="flex h-14 shrink-0 items-center gap-2">
        <div className="flex flex-1 items-center gap-2 px-3">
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
        <div className="ml-auto px-3">
          <NavActions />
        </div>
      </header>

      <div className="space-y-6 px-5 mb-5">
        <Tabs defaultValue="posts" className="w-full">
          <TabsList>
            <TabsTrigger value="posts">Marketing & Promoções</TabsTrigger>
            <TabsTrigger value="campaigns">Campanhas</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4">
            {error && (
              <p className="text-sm text-red-500">
                Erro ao carregar posts: {error.message}
              </p>
            )}
            <PostList
              posts={posts}
              isLoading={isLoading}
              onCreateNew={() => setIsCreatePostOpen(true)}
              onDelete={deletePost}
              onUpdateStatus={updateStatus}
            />
          </TabsContent>

          <TabsContent value="campaigns" className="space-y-4">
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
    </SidebarInset>
  );
}
