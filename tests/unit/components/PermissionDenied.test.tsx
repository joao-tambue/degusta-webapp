import { render, screen } from "@testing-library/react";
import { PermissionDenied } from "@/components/permissions/PermissionDenied";

describe("PermissionDenied", () => {
  it("renders default message without feature", () => {
    render(<PermissionDenied />);

    expect(screen.getByText("Acesso Restrito")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Você não tem permissão para aceder a esta secção.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Contacte um administrador se precisar de acesso.",
      ),
    ).toBeInTheDocument();
  });

  it("renders with feature name when provided", () => {
    render(<PermissionDenied feature="Tickets" />);

    expect(screen.getByText("Acesso Restrito")).toBeInTheDocument();
    expect(
      screen.getByText(
        'Você não tem permissão para aceder à secção "Tickets".',
      ),
    ).toBeInTheDocument();
  });

  it("renders shield alert icon", () => {
    const { container } = render(<PermissionDenied />);

    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
