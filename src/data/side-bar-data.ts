import {
  AudioWaveform,
  Command,
  GalleryVerticalEnd,
  Home,
  Layout,
  Settings2,
  ShoppingBag,
  TrendingUp,
  Users
} from "lucide-react"

export const data = {
  user: {
    name: "João Tambue",
    email: "joaotambue13@gmail.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Degusta",
      logo: GalleryVerticalEnd,
      plan: "Ao serviços",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
      isActive: true,
    },
    {
      title: "Analise de vendas",
      url: "/dashboard/salesAnalistcs",
      icon: Layout,
    },
    {
      title: "Produtos",
      url: "/dashboard/produtos",
      icon: ShoppingBag,
    },
    {
      title: "Motoboy",
      url: "/dashboard/motoboys",
      icon: Users,
    },
    {
      title: "Marketing",
      url: "/dashboard/marketing",
      icon: TrendingUp,
    },
    {
      title: "Definições",
      url: "/dashboard/settings",
      icon: Settings2,
    },
  ],
}