import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { usePanelNav } from "@/hooks/usePanelNav";
import { api } from "@/lib/axions";
import { useAuthStore } from "@/store/useAuthStore";
import { createTestQueryClient } from "../../utils/test-query-wrapper";

let pathname = "";

jest.mock("next/navigation", () => ({ usePathname: () => pathname }));
jest.mock("@/lib/axions", () => ({
  api: { get: jest.fn().mockResolvedValue({ data: [] }) },
}));

function renderNav(path: string, role: string, permissions?: string[]) {
  pathname = path;
  useAuthStore.setState({
    user: { id: 1, name: "Marta", role, permissions } as never,
  });
  const client = createTestQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePanelNav(), { wrapper }).result;
}

const navAt = (path: string, role: string, permissions?: string[]) =>
  renderNav(path, role, permissions).current;

const labels = ({ items }: ReturnType<typeof usePanelNav>) =>
  items.map(({ label }) => label);

describe("usePanelNav", () => {
  it("marca a área aberta, também nas páginas de dentro", () => {
    expect(navAt("/dashboard", "SUPERADMIN").activeHref).toBe("/dashboard");
    expect(navAt("/dashboard/produtos/7", "SUPERADMIN").activeHref).toBe(
      "/dashboard/produtos",
    );
  });

  it("não marca o Início numa área sem acesso", () => {
    const { items, activeHref, mobileActiveHref } = navAt(
      "/dashboard/motoboys",
      "MARKETING",
    );
    expect(items.some(({ href }) => href === activeHref)).toBe(false);
    expect(mobileActiveHref).toBe("/dashboard/mais");
  });

  it("mostra só as áreas que as permissões abrem", () => {
    expect(
      labels(navAt("/dashboard", "MARKETING", ["manage_marketing"])),
    ).toEqual(["Início", "Promoções"]);
    expect(labels(navAt("/dashboard", "COZINHA", ["view_tickets"]))).toEqual([
      "Início",
      "Cozinha",
    ]);
  });

  it("esconde as áreas que o servidor recusa", async () => {
    jest.mocked(api.get).mockRejectedValue({ response: { status: 403 } });
    const result = renderNav("/dashboard", "MARKETING");
    await waitFor(() =>
      expect(labels(result.current)).toEqual(["Início", "Promoções"]),
    );
    jest.mocked(api.get).mockResolvedValue({ data: [] });
  });
});
