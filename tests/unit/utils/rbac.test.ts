import {
  can,
  getAllowed,
  type PermissionKey,
  ROLE_FEATURES,
} from "@/utils/permissions/rbac";

describe("can()", () => {
  it.each([
    ["SUPERADMIN", "DASHBOARD", true],
    ["SUPERADMIN", "PRODUCTS", true],
    ["SUPERADMIN", "MARKETING", true],
    ["SUPERADMIN", "MOTOBOYS", true],
    ["SUPERADMIN", "SETTINGS", true],
    ["SUPERADMIN", "TICKETS", true],
    ["ADMIN", "DASHBOARD", true],
    ["ADMIN", "PRODUCTS", true],
    ["ADMIN", "MARKETING", false],
    ["ADMIN", "MOTOBOYS", false],
    ["ADMIN", "SETTINGS", false],
    ["ADMIN", "TICKETS", true],
    ["MARKETING", "DASHBOARD", true],
    ["MARKETING", "PRODUCTS", false],
    ["MARKETING", "MARKETING", true],
    ["MARKETING", "MOTOBOYS", false],
    ["MARKETING", "SETTINGS", false],
    ["MARKETING", "TICKETS", true],
  ])("can('%s', '%s') returns %s", (role, feature, expected) => {
    expect(can(role, feature as PermissionKey)).toBe(expected);
  });

  it("returns false when role is null", () => {
    expect(can(null, "DASHBOARD")).toBe(false);
  });

  it("returns false when role is undefined", () => {
    expect(can(undefined, "DASHBOARD")).toBe(false);
  });

  it("returns false when role is empty string", () => {
    expect(can("", "DASHBOARD")).toBe(false);
  });

  it("returns false when role does not exist in any feature", () => {
    expect(can("UNKNOWN_ROLE", "DASHBOARD")).toBe(false);
  });
});

describe("getAllowed()", () => {
  it("returns all features for SUPERADMIN", () => {
    const features = getAllowed("SUPERADMIN");
    expect(features).toContain("DASHBOARD");
    expect(features).toContain("PRODUCTS");
    expect(features).toContain("MARKETING");
    expect(features).toContain("MOTOBOYS");
    expect(features).toContain("SETTINGS");
    expect(features).toContain("CUSTOMERS");
    expect(features).toContain("TICKETS");
    expect(features).toHaveLength(7);
  });

  it("returns dashboard, products and tickets for ADMIN", () => {
    const features = getAllowed("ADMIN");
    expect(features).toContain("DASHBOARD");
    expect(features).toContain("PRODUCTS");
    expect(features).toContain("TICKETS");
    expect(features).not.toContain("MARKETING");
    expect(features).not.toContain("MOTOBOYS");
    expect(features).not.toContain("SETTINGS");
    expect(features).toHaveLength(3);
  });

  it("returns empty array for null", () => {
    expect(getAllowed(null)).toEqual([]);
  });

  it("returns empty array for undefined", () => {
    expect(getAllowed(undefined)).toEqual([]);
  });

  it("returns empty array for unknown role", () => {
    expect(getAllowed("GUEST")).toEqual([]);
  });
});

describe("ROLE_FEATURES", () => {
  it("has SUPERVISOR as the only role with MOTOBOYS access", () => {
    expect(ROLE_FEATURES.MOTOBOYS).toEqual(["SUPERADMIN"]);
  });

  it("has SUPERVISOR as the only role with SETTINGS access", () => {
    expect(ROLE_FEATURES.SETTINGS).toEqual(["SUPERADMIN"]);
  });
});
