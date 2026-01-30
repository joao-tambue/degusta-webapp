import { Card } from '../ui/card'
import { Button } from '../ui/button'
import {
  Plus,
  Calendar,
  Percent,
  Trash2,
  Pause,
  Play,
  CheckCircle
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '../ui/alert-dialog'
import { MarketingPostSkeleton } from '@/components/skeletons/MarketingPostSkeleton'

import Image from 'next/image'
import { MarketingPost, MarketingStatus } from '@/types/marketing'
import { Skeleton } from '../ui/skeleton'

interface PostListProps {
  posts: MarketingPost[]
  // isLoading: boolean
  onCreateNew: () => void
  onDelete: (id: string) => void
  onUpdateStatus: (id: string, status: MarketingStatus) => void
}

const statusLabels: Record<MarketingStatus, string> = {
  active: 'Ativo',
  scheduled: 'Agendado',
  ended: 'Finalizado'
}

export function PostList({
  posts,
  // isLoading,
  onCreateNew,
  onDelete,
  onUpdateStatus
}: PostListProps) {

  // if (isLoading) {
  //   return (
  //     <div className="space-y-4">
  //       {/* <div className="flex items-center justify-between">
  //         <Skeleton className="h-4 w-32" />
  //         <Skeleton className="h-10 w-40" />
  //       </div> */}

  //       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
  //         {Array.from({ length: 6 }).map((_, index) => (
  //           <MarketingPostSkeleton key={index} />
  //         ))}
  //       </div>
  //     </div>
  //   )
  // }

  if (!posts.length) {
    return (
      <Card className="p-12 text-center">
        <p className="text-gray-500">
          Nenhum Marketing foi adicionado ainda. Clique no botão para criar um marketing.
        </p>
        <Button
          onClick={onCreateNew}
          className="gap-2 bg-[#FF8901] hover:bg-[#FF8901]"
        >
          <Plus className="w-4 h-4" />
          Criar Novo Post
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Total: {posts.length} posts
        </p>

        <Button
          onClick={onCreateNew}
          className="gap-2 bg-[#FF8901] hover:bg-[#FF8901]"
        >
          <Plus className="w-4 h-4" />
          Criar Novo Post
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map(post => (
          <Card key={post.id} className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                {post.cover && (
                  <Image
                    src={post.cover}
                    alt={post.title}
                    width={270}
                    height={140}
                    className="rounded-md object-cover"
                  />
                )}

                <h4 className="text-gray-900 font-medium">
                  {post.title}
                </h4>
              </div>
            </div>

            {post.description && (
              <p className="text-gray-600 line-clamp-2">
                {post.description}
              </p>
            )}

            {post.discount && (
              <div className="flex items-center gap-2 text-green-600">
                <Percent className="w-4 h-4" />
                <span>{post.discount}% de desconto</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-gray-500">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">
                {new Date(post.startDate).toLocaleDateString('pt-PT')} –{' '}
                {new Date(post.endDate).toLocaleDateString('pt-PT')}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t">
              {post.status === 'active' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onUpdateStatus(post.id, 'ended')
                  }
                  className="gap-2 flex-1"
                >
                  <Pause className="w-3 h-3" />
                  Finalizar
                </Button>
              )}

              {post.status === 'scheduled' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onUpdateStatus(post.id, 'active')
                  }
                  className="gap-2 flex-1"
                >
                  <Play className="w-3 h-3" />
                  Ativar
                </Button>
              )}

              {post.status === 'ended' && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="gap-2 flex-1"
                >
                  <CheckCircle className="w-3 h-3" />
                  {statusLabels[post.status]}
                </Button>
              )}

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </AlertDialogTrigger>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Excluir Post
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir este post?
                      Esta ação não pode ser desfeita.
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
          </Card>
        ))}
      </div>
    </div>
  )
}
