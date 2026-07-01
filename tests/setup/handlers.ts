import { http, HttpResponse } from "msw";

export const handlers = [
  http.post("*/api/token/", () => {
    return HttpResponse.json({
      access: "fake-access-token",
      refresh: "fake-refresh-token",
      user: {
        id: 1,
        name: "Admin",
        phone: "923456789",
        role: "SUPERADMIN",
      },
    });
  }),

  http.get("*/admin/orders/", () => {
    return HttpResponse.json([
      {
        id: 1,
        client: "Cliente Teste",
        status: "completed",
        total: "1500.00",
        created_at: "2026-07-01T10:00:00Z",
      },
    ]);
  }),

  http.get("*/get-products/", () => {
    return HttpResponse.json([
      {
        id: 1,
        name: "Produto Teste",
        price: "100.00",
        stock: 10,
        category: "Bebidas",
        image: null,
      },
    ]);
  }),
];
