import { resolveRole, ROLE_ID_MAP } from "@/utils/permissions/roleMap";

describe("resolveRole()", () => {
  it("returns the string when raw is a string", () => {
    expect(resolveRole("SUPERADMIN")).toBe("SUPERADMIN");
  });

  it("returns null when raw is an empty string", () => {
    expect(resolveRole("")).toBeNull();
  });

  it("maps numeric role ID to role name", () => {
    expect(resolveRole(1)).toBe("SUPERADMIN");
    expect(resolveRole(2)).toBe("ADMIN");
  });

  it("returns null for unknown numeric role ID", () => {
    expect(resolveRole(99)).toBeNull();
  });

  it("extracts role name from object with name property", () => {
    const roleObj = { id: 1, name: "MARKETING" };
    expect(resolveRole(roleObj)).toBe("MARKETING");
  });

  it("returns null when object has no name property", () => {
    const roleObj = { id: 1 };
    expect(resolveRole(roleObj)).toBeNull();
  });

  it("returns null for null", () => {
    expect(resolveRole(null)).toBeNull();
  });

  it("returns null for undefined", () => {
    expect(resolveRole(undefined)).toBeNull();
  });

  it("returns null for boolean", () => {
    expect(resolveRole(false)).toBeNull();
  });
});

describe("ROLE_ID_MAP", () => {
  it("maps 1 to SUPERVISOR", () => {
    expect(ROLE_ID_MAP[1]).toBe("SUPERADMIN");
  });

  it("maps 2 to ADMIN", () => {
    expect(ROLE_ID_MAP[2]).toBe("ADMIN");
  });
});
