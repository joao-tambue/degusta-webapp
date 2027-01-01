import {
  can,
  FEATURES,
  type PermissionKey,
} from "@/utils/permissions/rbac";

const features = ["HOME", ...Object.keys(FEATURES)] as PermissionKey[];
const open = (role: string | null, permissions?: string[]) =>
  features.filter((feature) => can({ role, permissions }, feature));

describe("can()", () => {
  it("abre tudo a quem tem acesso total", () => {
    expect(open("SUPERADMIN")).toEqual(features);
    expect(open("SUPERADMIN", [])).toEqual(features);
  });

  it("segue as permissões que o servidor devolve", () => {
    expect(
      open("MARKETING", ["manage_marketing", "manage_coupons", "send_sms"]),
    ).toEqual(["HOME", "MARKETING", "SMS"]);
    expect(open("COZINHA", ["view_tickets", "manage_tickets"])).toEqual([
      "HOME",
      "TICKETS",
    ]);
    expect(open("ADMIN", ["view_orders", "view_users"])).toEqual([
      "HOME",
      "ORDERS",
      "SALES",
      "CUSTOMERS",
    ]);
  });

  it("guarda as definições para quem tem acesso total", () => {
    const everything = Object.values(FEATURES).flatMap(({ needs }) =>
      needs ? [needs] : [],
    );
    expect(can({ role: "ADMIN", permissions: everything }, "SETTINGS")).toBe(
      false,
    );
  });

  it("usa o papel enquanto não souber as permissões", () => {
    expect(open("ADMIN")).toEqual([
      "HOME",
      "ORDERS",
      "SALES",
      "DAY_STATS",
      "WEEK_STATS",
      "TICKETS",
      "PRODUCTS",
    ]);
    expect(open("MARKETING")).toEqual([
      "HOME",
      "ORDERS",
      "SALES",
      "DAY_STATS",
      "WEEK_STATS",
      "TICKETS",
      "MARKETING",
    ]);
    expect(open("COZINHA")).toEqual(["HOME"]);
  });

  it("não abre nada sem papel", () => {
    expect(open(null)).toEqual([]);
    expect(open("")).toEqual([]);
    expect(can(null, "HOME")).toBe(false);
    expect(can(undefined, "HOME")).toBe(false);
  });
});
