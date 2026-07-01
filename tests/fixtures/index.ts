export const mockProducts = [
  {
    id: 1,
    name: "Pizza Margherita",
    price: "2500.00",
    stock: 20,
    category: "Pizzas",
    image: "/images/pizza.jpg",
  },
  {
    id: 2,
    name: "Coca-Cola 2L",
    price: "350.00",
    stock: 50,
    category: "Bebidas",
    image: null,
  },
];

export const mockOrders = [
  {
    id: 1,
    client: "João Silva",
    status: "pending",
    total: "2850.00",
    created_at: "2026-07-01T10:00:00Z",
  },
  {
    id: 2,
    client: "Maria Santos",
    status: "completed",
    total: "1200.00",
    created_at: "2026-06-30T15:30:00Z",
  },
];

export const mockUser = {
  id: 1,
  name: "Admin Teste",
  phone: "923456789",
  email: "admin@test.com",
  role: "SUPERADMIN",
  avatar: null,
};

export const mockLoginResponse = {
  access: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicm9sZSI6IlNVUEVSQURNSU4ifQ.test",
  refresh: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.refresh",
  user: mockUser,
};
