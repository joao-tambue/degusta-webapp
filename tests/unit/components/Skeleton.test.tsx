import { render } from "@testing-library/react";
import { Skeleton } from "@/components/ui/skeleton";

describe("Skeleton", () => {
  it("renders with default classes", () => {
    const { container } = render(<Skeleton />);

    const div = container.firstChild as HTMLElement;
    expect(div).toBeInTheDocument();
    expect(div.tagName).toBe("DIV");
    expect(div.className).toContain("animate-pulse");
    expect(div.className).toContain("rounded-md");
  });

  it("applies custom className", () => {
    const { container } = render(<Skeleton className="h-10 w-full" />);

    const div = container.firstChild as HTMLElement;
    expect(div.className).toContain("h-10");
    expect(div.className).toContain("w-full");
  });

  it("passes additional props", () => {
    const { container } = render(
      <Skeleton data-testid="skeleton-test" />,
    );

    expect(container.querySelector('[data-testid="skeleton-test"]')).toBeInTheDocument();
  });
});
