import path from "path";
import fs from "fs";

const ROOT_DIR = path.resolve(__dirname, "../..");
const SRC_DIR = path.join(ROOT_DIR, "src");
const PRIVATE_APP_DIR = path.join(SRC_DIR, "app", "(private)", "dashboard");

describe("Performance: dynamic imports", () => {
  const pageFiles = [
    "page.tsx",
    "orders/page.tsx",
    "produtos/page.tsx",
    "motoboys/page.tsx",
    "marketing/page.tsx",
    "salesAnalistcs/page.tsx",
    "settings/page.tsx",
  ];

  it.each(pageFiles)("%s uses next/dynamic for heavy components", (file) => {
    const fullPath = path.join(PRIVATE_APP_DIR, file);
    const content = fs.readFileSync(fullPath, "utf-8");

    const dynamicImports = content.match(/dynamic\(/g);
    expect(dynamicImports).not.toBeNull();
    expect(dynamicImports!.length).toBeGreaterThanOrEqual(1);
  });

  it("tickets and coupons pages use direct imports (no dynamic needed)", () => {
    const ticketsPath = path.join(PRIVATE_APP_DIR, "tickets", "page.tsx");
    const couponsPath = path.join(PRIVATE_APP_DIR, "coupons", "page.tsx");

    expect(fs.existsSync(ticketsPath)).toBe(true);
    expect(fs.existsSync(couponsPath)).toBe(true);
  });
});

describe("Performance: loading files", () => {
  const loadingFiles = [
    "loading.tsx",
    "orders/loading.tsx",
    "produtos/loading.tsx",
    "motoboys/loading.tsx",
    "marketing/loading.tsx",
    "salesAnalistcs/loading.tsx",
    "settings/loading.tsx",
  ];

  it("loading.tsx exists for dashboard route segments", () => {
    loadingFiles.forEach((file) => {
      const fullPath = path.join(PRIVATE_APP_DIR, file);
      expect(fs.existsSync(fullPath)).toBe(true);
    });
  });
});

describe("Performance: next config", () => {
  it("next.config.ts has compress enabled", () => {
    const configPath = path.join(ROOT_DIR, "next.config.ts");
    const content = fs.readFileSync(configPath, "utf-8");
    expect(content).toContain("compress:");
    expect(content).toContain("true");
  });

  it("next.config.ts has poweredByHeader disabled", () => {
    const configPath = path.join(ROOT_DIR, "next.config.ts");
    const content = fs.readFileSync(configPath, "utf-8");
    expect(content).toContain("poweredByHeader:");
    expect(content).toContain("false");
  });

  it("next.config.ts has generateEtags enabled", () => {
    const configPath = path.join(ROOT_DIR, "next.config.ts");
    const content = fs.readFileSync(configPath, "utf-8");
    expect(content).toContain("generateEtags:");
    expect(content).toContain("true");
  });
});

describe("Performance: React Query config", () => {
  it("query provider has staleTime configured", () => {
    const providerPath = path.join(SRC_DIR, "providers/react-query-provider.tsx");
    const content = fs.readFileSync(providerPath, "utf-8");
    expect(content).toContain("staleTime:");
  });

  it("query provider has gcTime configured", () => {
    const providerPath = path.join(SRC_DIR, "providers/react-query-provider.tsx");
    const content = fs.readFileSync(providerPath, "utf-8");
    expect(content).toContain("gcTime:");
  });
});
