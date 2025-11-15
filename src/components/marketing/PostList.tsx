import { MarketingPost } from '../../app/(private)/dashboard/marketing/page';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Plus, Calendar, Percent, Trash2, Pause, Play, CheckCircle } from 'lucide-react';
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
} from '../ui/alert-dialog';

interface PostListProps {
  posts: MarketingPost[];
  onCreateNew: () => void;
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: MarketingPost['status']) => void;
}

const typeLabels = {
  discount: 'Desconto',
  promotion: 'Promoção',
  announcement: 'Anúncio',
  event: 'Evento'
};

const statusLabels = {
  active: 'Ativo',
  scheduled: 'Agendado',
  ended: 'Finalizado'
};

const statusColors = {
  active: 'bg-green-500',
  scheduled: 'bg-blue-500',
  ended: 'bg-gray-500'
};

export function PostList({ posts, onCreateNew, onDelete, onUpdateStatus }: PostListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-600">Total: {posts.length} posts</p>
        <Button onClick={onCreateNew} className="gap-2 bg-[#FF8901] hover:bg-[#FF8901]">
          <Plus className="w-4 h-4" />
          Criar Novo Post
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Card key={post.id} className="p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">{typeLabels[post.type]}</Badge>
                  <div className={`w-2 h-2 rounded-full ${statusColors[post.status]}`} />
                </div>
                <h4 className="text-gray-900">{post.title}</h4>
              </div>
            </div>

            <p className="text-gray-600 line-clamp-2">{post.description}</p>

            {post.discount && (
              <div className="flex items-center gap-2 text-green-600">
                <Percent className="w-4 h-4" />
                <span>{post.discount}% de desconto</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-gray-500">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">
                {new Date(post.startDate).toLocaleDateString('pt-PT')} - {new Date(post.endDate).toLocaleDateString('pt-PT')}
              </span>
            </div>

            {post.products && post.products.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {post.products.slice(0, 3).map((product, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {product}
                  </Badge>
                ))}
                {post.products.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{post.products.length - 3}
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t">
              {post.status === 'active' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUpdateStatus(post.id, 'ended')}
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
                  onClick={() => onUpdateStatus(post.id, 'active')}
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
                    <AlertDialogTitle>Excluir Post</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(post.id)} className="bg-red-500 hover:bg-red-600">
                      Excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </Card>
        ))}
      </div>

      {posts.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-gray-500">
            Nenhum post criado ainda. Clique em <span className='text-black font-semibold'>Criar Novo Post</span> para começar.
          </p>
        </Card>
      )}
    </div>
  );
}
