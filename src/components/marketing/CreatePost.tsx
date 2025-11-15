import { useState } from 'react';
import { MarketingPost } from '../../app/(private)/dashboard/marketing/page';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface CreatePostProps {
  onSubmit: (post: Omit<MarketingPost, 'id'>) => void;
  onCancel: () => void;
}

export function CreatePost({ onSubmit, onCancel }: CreatePostProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'discount' as MarketingPost['type'],
    discount: '',
    startDate: '',
    endDate: '',
    status: 'scheduled' as MarketingPost['status'],
    products: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const post: Omit<MarketingPost, 'id'> = {
      title: formData.title,
      description: formData.description,
      type: formData.type,
      discount: formData.discount ? Number(formData.discount) : undefined,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
      products: formData.products ? formData.products.split(',').map(p => p.trim()) : undefined
    };

    onSubmit(post);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-gray-900 mb-1">Criar Novo Post</h3>
        <p className="text-gray-600">
          Preencha os detalhes do seu post promocional
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Título *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Ex: Desconto de Verão"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Tipo *</Label>
          <Select
            value={formData.type}
            onValueChange={(value: MarketingPost['type']) => 
              setFormData({ ...formData, type: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="discount">Desconto</SelectItem>
              <SelectItem value="promotion">Promoção</SelectItem>
              <SelectItem value="announcement">Anúncio</SelectItem>
              <SelectItem value="event">Evento</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descreva os detalhes da promoção..."
          rows={3}
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="discount">Desconto (%)</Label>
          <Input
            id="discount"
            type="number"
            min="0"
            max="100"
            value={formData.discount}
            onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
            placeholder="Ex: 30"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="startDate">Data Início *</Label>
          <Input
            id="startDate"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">Data Fim *</Label>
          <Input
            id="endDate"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="products">Produtos (separados por vírgula)</Label>
        <Input
          id="products"
          value={formData.products}
          onChange={(e) => setFormData({ ...formData, products: e.target.value })}
          placeholder="Ex: Produto A, Produto B, Produto C"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status *</Label>
        <Select
          value={formData.status}
          onValueChange={(value: MarketingPost['status']) => 
            setFormData({ ...formData, status: value })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="scheduled">Agendado</SelectItem>
            <SelectItem value="active">Ativo</SelectItem>
            <SelectItem value="ended">Finalizado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1 bg-[#FF8901] hover:bg-[#FF8901]">
          Criar Post
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
      </div>
    </form>
  );
}
