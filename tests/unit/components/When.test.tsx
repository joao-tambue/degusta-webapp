import { render, screen } from "@testing-library/react";
import When from "@/components/When";

describe("When", () => {
  it("renders children when expr is true", () => {
    render(
      <When expr={true}>
        <span>Conteúdo visível</span>
      </When>,
    );

    expect(screen.getByText("Conteúdo visível")).toBeInTheDocument();
  });

  it("does NOT render children when expr is false", () => {
    render(
      <When expr={false}>
        <span>Conteúdo oculto</span>
      </When>,
    );

    expect(screen.queryByText("Conteúdo oculto")).not.toBeInTheDocument();
  });

  it("renders Else content when expr is false", () => {
    render(
      <When expr={false}>
        <span>Conteúdo principal</span>
        <When.Else>
          <span>Conteúdo alternativo</span>
        </When.Else>
      </When>,
    );

    expect(screen.queryByText("Conteúdo principal")).not.toBeInTheDocument();
    expect(screen.getByText("Conteúdo alternativo")).toBeInTheDocument();
  });

  it("renders When content and NOT Else when expr is true", () => {
    render(
      <When expr={true}>
        <span>Conteúdo principal</span>
        <When.Else>
          <span>Conteúdo alternativo</span>
        </When.Else>
      </When>,
    );

    expect(screen.getByText("Conteúdo principal")).toBeInTheDocument();
    expect(
      screen.queryByText("Conteúdo alternativo"),
    ).not.toBeInTheDocument();
  });

  it("works with function expr", () => {
    render(
      <When expr={() => 1 + 1 === 2}>
        <span>Matemática funciona</span>
      </When>,
    );

    expect(screen.getByText("Matemática funciona")).toBeInTheDocument();
  });

  it("works with function children", () => {
    render(
      <When expr={true}>
        {() => <span>Renderizado via função</span>}
      </When>,
    );

    expect(
      screen.getByText("Renderizado via função"),
    ).toBeInTheDocument();
  });
});
