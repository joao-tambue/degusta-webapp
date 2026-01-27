import { Campaign, } from "@/types/interfaces";

// export const initialPosts: MarketingPost[] = [
//   {
//     id: '1',
//     title: 'Desconto de Verão - 30% OFF',
//     description: 'Aproveite nossos descontos incríveis em toda a linha de produtos de verão!',
//     type: 'discount',
//     discount: 30,
//     startDate: '2025-11-15',
//     endDate: '2025-12-15',
//     status: 'active',
//     products: ['Produto A', 'Produto B', 'Produto C']
//   },
//   {
//     id: '2',
//     title: 'Black Friday - Até 50% OFF',
//     description: 'Prepare-se para a maior promoção do ano!',
//     type: 'promotion',
//     discount: 50,
//     startDate: '2025-11-29',
//     endDate: '2025-11-30',
//     status: 'scheduled'
//   }
// ];

export const initialCampaigns: Campaign[] = [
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