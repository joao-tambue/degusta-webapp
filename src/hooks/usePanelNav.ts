"use client";

import { usePathname } from "next/navigation";
import type { NavItem } from "@/components/painel/menu-item";
import {
  HOME_HREF,
  isMobileArea,
  KITCHEN_HREF,
  MORE_HREF,
  moreItem,
  navConfig,
  ORDERS_HREF,
  SALES_HREF,
} from "@/data/side-bar-data";
import { useAuthStore } from "@/store/useAuthStore";
import { can } from "@/utils/permissions/rbac";
import { roleLabel } from "@/utils/permissions/roles";
import { inStage } from "@/utils/orders";
import { useOrders } from "./useOrders";
import { useKitchenSlips } from "./useKitchen";

export function usePanelNav() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = user?.role ?? null;
  const { orders, forbidden } = useOrders();
  const kitchen = useKitchenSlips();

  const counts: Record<string, number> = {
    [ORDERS_HREF]: orders.filter((order) => inStage(order, "pending")).length,
    [KITCHEN_HREF]: kitchen.slips.filter(({ printed }) => !printed).length,
  };

  const refused = [
    ...(forbidden ? [ORDERS_HREF, SALES_HREF] : []),
    ...(kitchen.forbidden ? [KITCHEN_HREF] : []),
  ];

  const items: NavItem[] = navConfig
    .filter(({ permission }) => can(user, permission))
    .filter(({ href }) => !refused.includes(href))
    .map(({ label, icon, href }) => ({
      label,
      icon,
      href,
      count: counts[href],
    }));

  const activeHref =
    items
      .map(({ href }) => href)
      .filter(
        (href) =>
          pathname === href ||
          (href !== HOME_HREF && pathname.startsWith(`${href}/`)),
      )
      .sort((a, b) => b.length - a.length)[0] ?? pathname;

  return {
    items,
    activeHref: pathname === MORE_HREF ? MORE_HREF : activeHref,
    mobileItems: [...items.filter(({ href }) => isMobileArea(href)), moreItem],
    mobileActiveHref:
      isMobileArea(activeHref) && pathname !== MORE_HREF
        ? activeHref
        : MORE_HREF,
    moreItems: items.filter(({ href }) => !isMobileArea(href)),
    user: {
      name: user?.name || "Utilizador",
      photo: user?.profile_picture,
      role: role ? roleLabel(role) : "Equipa Degusta",
    },
  };
}
