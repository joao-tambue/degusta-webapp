import { useEffect, useState } from 'react'
import { CreateMarketingPostDTO, MarketingPost, MarketingStatus } from '@/types/marketing'
import { marketingService } from '@/services/marketing.service'

export function useMarketingPosts() {
  const [posts, setPosts] = useState<MarketingPost[]>([])
  const [loading, setLoading] = useState(true)

  async function loadPosts() {
    try {
      setLoading(true)
      const data = await marketingService.getAll()
      setPosts(data)
    } finally {
      setLoading(false)
    }
  }

  async function updateStatus(id: string, status: MarketingStatus) {
    if (status === 'active') {
      await marketingService.activate(id)
    } else if (status === 'ended') {
      await marketingService.deactivate(id)
    }

    setPosts(prev =>
      prev.map(post =>
        post.id === id ? { ...post, status } : post
      )
    )
  }

  async function deletePost(id: string) {
    // quando existir endpoint DELETE
    setPosts(prev => prev.filter(post => post.id !== id))
  }

  async function createPost(data: CreateMarketingPostDTO) {
    await marketingService.create(data)
    await loadPosts() // refresh automático
  }

  useEffect(() => {
    loadPosts()
  }, [])

  return {
    posts,
    loading,
    updateStatus,
    deletePost,
    createPost
  }
}