import {
  GalleryVerticalEnd,
  Home,
  Layout,
  Receipt,
  Settings2,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";

export const data = {
  teams: [
    {
      name: "Degusta",
      logo: GalleryVerticalEnd,
      plan: "Ao serviços",
    },
  ],
};

export const navConfig = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    permission: "DASHBOARD",
  },
  {
    title: "Analise de vendas",
    url: "/dashboard/salesAnalistcs",
    icon: Layout,
    permission: "DASHBOARD",
  },
  {
    title: "Produtos",
    url: "/dashboard/produtos",
    icon: ShoppingBag,
    permission: "PRODUCTS",
  },
  {
    title: "Motoboy",
    url: "/dashboard/motoboys",
    icon: Users,
    permission: "MOTOBOYS",
  },
  {
    title: "Tickets",
    url: "/dashboard/tickets",
    icon: Receipt,
    permission: "TICKETS",
  },
  {
    title: "Marketing",
    url: "/dashboard/marketing",
    icon: TrendingUp,
    permission: "MARKETING",
  },
  {
    title: "Definições",
    url: "/dashboard/settings",
    icon: Settings2,
    permission: "SETTINGS",
  },
];
