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
import {
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { PostList } from '@/components/marketing/PostList';
import { CreatePost } from '@/components/marketing/CreatePost';
import { CampaignList } from '@/components/marketing/CampaignList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

export interface MarketingPost {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'promotion' | 'announcement' | 'event';
  discount?: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'ended';
  imageUrl?: string;
  products?: string[];
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'paused' | 'completed';
  channels: string[];
}

const initialPosts: MarketingPost[] = [
  {
    id: '1',
    title: 'Desconto de Verão - 30% OFF',
    description: 'Aproveite nossos descontos incríveis em toda a linha de produtos de verão!',
    type: 'discount',
    discount: 30,
    startDate: '2025-11-15',
    endDate: '2025-12-15',
    status: 'active',
    products: ['Produto A', 'Produto B', 'Produto C']
  },
  {
    id: '2',
    title: 'Black Friday - Até 50% OFF',
    description: 'Prepare-se para a maior promoção do ano!',
    type: 'promotion',
    discount: 50,
    startDate: '2025-11-29',
    endDate: '2025-11-30',
    status: 'scheduled'
  }
];

const initialCampaigns: Campaign[] = [
  {
    id: '1',
    name: 'Campanha de Natal 2025',
    description: 'Campanha promocional para o período natalino',
    budget: 50000,
    spent: 23500,
    startDate: '2025-12-01',
    endDate: '2025-12-25',
    status: 'active',
    channels: ['Facebook', 'Instagram', 'Google Ads']
  }
];

export default function Marketing() {
    const [title] = useState<string>("Marketing");

    const [posts, setPosts] = useState<MarketingPost[]>(initialPosts);
    const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
    const [showCreatePost, setShowCreatePost] = useState(false);

    const handleCreatePost = (post: Omit<MarketingPost, 'id'>) => {
        const newPost: MarketingPost = {
        ...post,
        id: Date.now().toString()
        };
        setPosts([newPost, ...posts]);
        setShowCreatePost(false);
    };

    const handleDeletePost = (id: string) => {
        setPosts(posts.filter(post => post.id !== id));
    };

    const handleUpdatePostStatus = (id: string, status: MarketingPost['status']) => {
        setPosts(posts.map(post => 
        post.id === id ? { ...post, status } : post
        ));
    };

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
                                    {title}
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
                        <TabsTrigger value="posts">Posts & Promoções</TabsTrigger>
                        <TabsTrigger value="campaigns">Campanhas</TabsTrigger>
                    </TabsList>

                    <TabsContent value="posts" className="space-y-4">
                    {showCreatePost ? (
                        <Card className="p-6">
                            <CreatePost
                                onSubmit={handleCreatePost}
                                onCancel={() => setShowCreatePost(false)}
                            />
                        </Card>
                    ) : (
                        <PostList
                        posts={posts}
                        onCreateNew={() => setShowCreatePost(true)}
                        onDelete={handleDeletePost}
                        onUpdateStatus={handleUpdatePostStatus}
                        />
                    )}
                    </TabsContent>

                    <TabsContent value="campaigns" className="space-y-4">
                    <CampaignList
                        campaigns={campaigns}
                        onUpdate={(id, updates) => {
                        setCampaigns(campaigns.map(c => 
                            c.id === id ? { ...c, ...updates } : c
                        ));
                        }}
                    />
                    </TabsContent>
                </Tabs>
            </div>

        </SidebarInset>
    );
}