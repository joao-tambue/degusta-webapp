import { rolesService } from "@/services/roles.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("rolesService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockPermissions = [
    { id: 1, codename: "view_dashboard", name: "Ver Dashboard", description: "Acesso ao dashboard" },
    { id: 2, codename: "manage_products", name: "Gerir Produtos", description: "CRUD de produtos" },
  ];

  const mockRoles = [
    {
      id: 1,
      name: "SUPERADMIN",
      permissions: mockPermissions,
    },
    {
      id: 2,
      name: "ADMIN",
      permissions: [mockPermissions[0]],
    },
  ];

  describe("getAll", () => {
    it("fetches all roles", async () => {
      mockedApi.get.mockResolvedValue({ data: mockRoles });

      const result = await rolesService.getAll();
      expect(result).toEqual(mockRoles);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/roles/");
    });
  });

  describe("create", () => {
    it("creates a new role", async () => {
      const payload = { name: "MARKETING", permission_ids: [1, 3] };
      const created = { id: 3, name: "MARKETING", permissions: [mockPermissions[0]] };
      mockedApi.post.mockResolvedValue({ data: created });

      const result = await rolesService.create(payload);
      expect(result).toEqual(created);
      expect(mockedApi.post).toHaveBeenCalledWith("/admin/create-role/", payload);
    });
  });

  describe("update", () => {
    it("updates a role", async () => {
      mockedApi.put.mockResolvedValue({});

      await rolesService.update(2, { permission_ids: [1, 2] });
      expect(mockedApi.put).toHaveBeenCalledWith("/admin/roles/2/", {
        permission_ids: [1, 2],
      });
    });
  });

  describe("delete", () => {
    it("deletes a role by id", async () => {
      mockedApi.delete.mockResolvedValue({});

      await rolesService.delete(3);
      expect(mockedApi.delete).toHaveBeenCalledWith("/admin/roles/3/delete/");
    });
  });

  describe("getPermissions", () => {
    it("fetches all permissions", async () => {
      mockedApi.get.mockResolvedValue({ data: mockPermissions });

      const result = await rolesService.getPermissions();
      expect(result).toEqual(mockPermissions);
      expect(mockedApi.get).toHaveBeenCalledWith("/admin/permissions/");
    });
  });
});
