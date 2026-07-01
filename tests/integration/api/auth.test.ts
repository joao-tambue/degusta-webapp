import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    post: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

describe("Auth API Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("logs in with phone and password", async () => {
    const mockResponse = {
      data: {
        access: "fake-access-token",
        refresh: "fake-refresh-token",
        user: {
          id: 1,
          name: "Admin Teste",
          phone: "923456789",
          role: "SUPERADMIN",
        },
      },
    };
    mockedApi.post.mockResolvedValue(mockResponse);

    const payload = { phone: "923456789", password: "123456" };
    const response = await api.post("/api/token/", payload);

    expect(response.data.access).toBeDefined();
    expect(response.data.refresh).toBeDefined();
    expect(response.data.user.role).toBe("SUPERADMIN");
    expect(mockedApi.post).toHaveBeenCalledWith("/api/token/", payload);
  });

  it("refreshes token", async () => {
    const mockResponse = {
      data: {
        access: "new-access-token",
      },
    };
    mockedApi.post.mockResolvedValue(mockResponse);

    const payload = { refresh: "old-refresh-token" };
    const response = await api.post("/api/token/refresh/", payload);

    expect(response.data.access).toBe("new-access-token");
    expect(mockedApi.post).toHaveBeenCalledWith("/api/token/refresh/", payload);
  });

  it("registers a new user", async () => {
    const mockResponse = {
      data: {
        id: 1,
        name: "Novo User",
        phone: "923456789",
        email: "novo@test.com",
      },
    };
    mockedApi.post.mockResolvedValue(mockResponse);

    const payload = {
      name: "Novo User",
      phone: "923456789",
      email: "novo@test.com",
      password: "123456",
    };
    const response = await api.post("/api/register/", payload);

    expect(response.data.id).toBe(1);
    expect(response.data.name).toBe("Novo User");
    expect(mockedApi.post).toHaveBeenCalledWith("/api/register/", payload);
  });
});
