import type { NavItem } from "@/components/painel/menu-item";
import type { PermissionKey } from "@/utils/permissions/rbac";

type PanelArea = NavItem & { permission: PermissionKey };

export const HOME_HREF = "/dashboard";
export const ORDERS_HREF = "/dashboard/orders";
export const KITCHEN_HREF = "/dashboard/tickets";
export const DISHES_HREF = "/dashboard/produtos";
export const REVIEWS_HREF = `${DISHES_HREF}?vista=avaliacoes`;
export const PROMOTIONS_HREF = "/dashboard/marketing";
export const COURIERS_HREF = "/dashboard/motoboys";
export const CUSTOMERS_HREF = "/dashboard/clientes";
export const SALES_HREF = "/dashboard/salesAnalistcs";
export const SETTINGS_HREF = "/dashboard/settings";
export const MORE_HREF = "/dashboard/mais";

export const navConfig: PanelArea[] = [
  {
    label: "Início",
    href: HOME_HREF,
    icon: "inicio",
    permission: "DASHBOARD",
  },
  {
    label: "Pedidos",
    href: ORDERS_HREF,
    icon: "pedidos",
    permission: "DASHBOARD",
  },
  {
    label: "Cozinha",
    href: KITCHEN_HREF,
    icon: "cozinha",
    permission: "TICKETS",
  },
  {
    label: "Pratos",
    href: DISHES_HREF,
    icon: "produtos",
    permission: "PRODUCTS",
  },
  {
    label: "Promoções",
    href: PROMOTIONS_HREF,
    icon: "promocoes",
    permission: "MARKETING",
  },
  {
    label: "Estafetas",
    href: COURIERS_HREF,
    icon: "estafeta",
    permission: "MOTOBOYS",
  },
  {
    label: "Clientes",
    href: CUSTOMERS_HREF,
    icon: "perfil",
    permission: "CUSTOMERS",
  },
  {
    label: "Vendas",
    href: SALES_HREF,
    icon: "vendas",
    permission: "DASHBOARD",
  },
  {
    label: "Definições",
    href: SETTINGS_HREF,
    icon: "definicoes",
    permission: "SETTINGS",
  },
];

const mobileHrefs = [HOME_HREF, ORDERS_HREF, KITCHEN_HREF];

export const isMobileArea = (href: string): boolean =>
  mobileHrefs.includes(href);

export const moreItem: NavItem = {
  label: "Mais",
  href: MORE_HREF,
  icon: "mais-opcoes",
};
