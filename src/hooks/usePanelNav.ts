"use client";

import { usePathname } from "next/navigation";
import type { NavItem } from "@/components/painel/menu-item";
import {
  isMobileArea,
  KITCHEN_HREF,
  MORE_HREF,
  moreItem,
  navConfig,
  ORDERS_HREF,
} from "@/data/side-bar-data";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";
import { inStage } from "@/utils/orders";
import { useOrders } from "./useOrders";
import { useTickets } from "./useTickets";

const roleNames: Record<string, string> = {
  SUPERADMIN: "Acesso total",
  ADMIN: "Administração",
  MARKETING: "Marketing",
};

export function usePanelNav() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? null;
  const { orders, forbidden } = useOrders();
  const { data: tickets } = useTickets(can(role, "TICKETS"));

  const counts: Record<string, number> = {
    [ORDERS_HREF]: orders.filter((order) => inStage(order, "pending")).length,
    [KITCHEN_HREF]: Array.isArray(tickets)
      ? tickets.filter(({ printed }) => !printed).length
      : 0,
  };

  const items: NavItem[] = navConfig
    .filter(({ permission }) => can(role, permission))
    .filter(({ href }) => !(forbidden && href === ORDERS_HREF))
    .map(({ label, icon, href }) => ({
      label,
      icon,
      href,
      count: counts[href],
    }));

  const activeHref =
    items
      .map(({ href }) => href)
      .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
      .sort((a, b) => b.length - a.length)[0] ?? pathname;

  return {
    items,
    activeHref: pathname === MORE_HREF ? MORE_HREF : activeHref,
    mobileItems: [...items.filter(({ href }) => isMobileArea(href)), moreItem],
    mobileActiveHref: isMobileArea(activeHref) && pathname !== MORE_HREF
      ? activeHref
      : MORE_HREF,
    moreItems: items.filter(({ href }) => !isMobileArea(href)),
    user: {
      name: user?.name || "Utilizador",
      role: (role && (roleNames[role] ?? role)) || "Equipa Degusta",
    },
  };
}
