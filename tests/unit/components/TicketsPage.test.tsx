import { render, screen } from "@testing-library/react";
import TicketsPage from "@/app/(private)/dashboard/tickets/page";

jest.mock("@/components/ui/sidebar", () => ({
  SidebarInset: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SidebarTrigger: () => <button>trigger</button>,
}));

jest.mock("@/components/ui/breadcrumb", () => ({
  Breadcrumb: ({ children }: { children: React.ReactNode }) => <nav>{children}</nav>,
  BreadcrumbItem: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  BreadcrumbList: ({ children }: { children: React.ReactNode }) => <ol>{children}</ol>,
  BreadcrumbPage: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));

jest.mock("@/components/ui/separator", () => ({
  Separator: () => <hr />,
}));

jest.mock("@/components/nav-actions", () => ({
  NavActions: () => <div>NavActions</div>,
}));

jest.mock("@/utils/permissions/rbac", () => ({
  ...jest.requireActual("@/utils/permissions/rbac"),
  can: jest.fn().mockReturnValue(true),
}));

const mockTickets = [
  { id: 1, order: 101, customer_name: "João Silva", status: "pending", items: [{ id: 1, product: 1, product_name: "Pizza", qty: 2, notes: "" }], printed: false, created_at: "2026-07-01T10:00:00Z" },
  { id: 2, order: 102, customer_name: "Maria Santos", status: "ready", items: [{ id: 2, product: 2, product_name: "Hambúrguer", qty: 1, notes: "Sem queijo" }], printed: true, created_at: "2026-07-01T10:30:00Z" },
];

const mockMarkPrinted = { mutate: jest.fn(), isPending: false };
const mockPrintTicket = { mutateAsync: jest.fn(), isPending: false };

jest.mock("@/hooks/useTickets", () => ({
  useTickets: jest.fn(),
  useMarkTicketPrinted: jest.fn(),
  usePrintTicket: jest.fn(),
}));

const { useTickets, useMarkTicketPrinted, usePrintTicket } =
  jest.requireMock("@/hooks/useTickets");

describe("TicketsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useTickets.mockReturnValue({ data: mockTickets, isLoading: false, isError: false });
    useMarkTicketPrinted.mockReturnValue(mockMarkPrinted);
    usePrintTicket.mockReturnValue(mockPrintTicket);
  });

  it("renders page title and description", () => {
    render(<TicketsPage />);

    const titles = screen.getAllByText("Tickets de Cozinha");
    expect(titles.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Pedidos pendentes de preparo na cozinha")).toBeInTheDocument();
  });

  it("renders ticket rows with customer names", () => {
    render(<TicketsPage />);

    expect(screen.getByText("#101")).toBeInTheDocument();
    expect(screen.getByText("João Silva")).toBeInTheDocument();
    expect(screen.getByText("Maria Santos")).toBeInTheDocument();
  });

  it("shows Impresso badge for printed tickets", () => {
    render(<TicketsPage />);

    const printedBadges = screen.getAllByText("Impresso");
    expect(printedBadges.length).toBeGreaterThanOrEqual(1);
  });

  it("shows Pendente badge for unprinted tickets", () => {
    render(<TicketsPage />);

    expect(screen.getByText("Pendente")).toBeInTheDocument();
  });

  it("shows empty state when no tickets", () => {
    useTickets.mockReturnValue({ data: [], isLoading: false, isError: false });
    render(<TicketsPage />);

    expect(screen.getByText("Nenhum ticket encontrado.")).toBeInTheDocument();
  });
});
