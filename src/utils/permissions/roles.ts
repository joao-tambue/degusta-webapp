import type { Permission, Role } from "@/services/roles.service";

export const FULL_ACCESS = "SUPERADMIN";

const roleNames: Record<string, string> = {
  [FULL_ACCESS]: "Acesso total",
  ADMIN: "Administração",
  MARKETING: "Marketing",
};

export const isBuiltInRole = (name: string): boolean =>
  Object.hasOwn(roleNames, name);

export const roleLabel = (name: string): string =>
  roleNames[name] ??
  (name === name.toUpperCase()
    ? name.charAt(0) + name.slice(1).toLowerCase()
    : name);

type Area = {
  title: string;
  menu: string[];
  description: string;
  codenames: string[];
};

export const accessAreas: Area[] = [
  {
    title: "Início e vendas",
    menu: ["Início", "Vendas"],
    description: "Ver indicadores e pedidos",
    codenames: [
      "view_daily_stats",
      "view_weekly_stats",
      "view_monthly_stats",
      "view_annual_stats",
      "view_reports",
      "view_orders",
      "manage_orders",
      "export_data",
    ],
  },
  {
    title: "Pratos",
    menu: ["Pratos"],
    description: "Pratos, categorias e avaliações",
    codenames: [
      "manage_products",
      "manage_categories",
      "view_reviews",
      "moderate_reviews",
      "export_data",
    ],
  },
  {
    title: "Cozinha",
    menu: ["Cozinha"],
    description: "Ver e imprimir talões",
    codenames: ["view_tickets", "manage_tickets"],
  },
  {
    title: "Estafetas",
    menu: ["Estafetas"],
    description: "Gerir quem entrega",
    codenames: ["manage_motoboys"],
  },
  {
    title: "Clientes",
    menu: ["Clientes"],
    description: "Ver clientes e os pedidos deles",
    codenames: ["view_users", "view_orders"],
  },
  {
    title: "Promoções",
    menu: ["Promoções"],
    description: "Promoções, cupões e SMS",
    codenames: ["manage_marketing", "manage_coupons", "send_sms"],
  },
];

export function openAreas(role?: Pick<Role, "permissions">): string[] {
  const owned = new Set(role?.permissions.map(({ codename }) => codename));
  return accessAreas
    .filter(({ codenames }) => owned.has(codenames[0]))
    .map(({ title }) => title);
}

export function accessText(role: Role): string {
  if (role.name === FULL_ACCESS) return "Todas as áreas";
  const open = openAreas(role);
  return (
    accessAreas
      .filter(({ title }) => open.includes(title))
      .flatMap(({ menu }) => menu)
      .join(", ") || "Ainda sem áreas"
  );
}

export function permissionIds(
  permissions: Permission[],
  chosen: string[],
  role?: Role,
): number[] {
  const before = openAreas(role);
  const owned = new Set(role?.permissions.map(({ codename }) => codename));
  const next = new Set(owned);

  accessAreas
    .filter(({ title }) => before.includes(title) && !chosen.includes(title))
    .forEach(({ codenames }) => codenames.forEach((name) => next.delete(name)));
  accessAreas
    .filter(({ title }) => chosen.includes(title))
    .forEach(({ title, codenames }) =>
      codenames
        .filter((name) => owned.has(name) || !before.includes(title))
        .forEach((name) => next.add(name)),
    );

  return permissions
    .filter(({ codename }) => next.has(codename))
    .map(({ id }) => id);
}
