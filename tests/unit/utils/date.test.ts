import { formatDateToApi } from "@/utils/date.utils";

describe("formatDateToApi()", () => {
  it("converts YYYY-MM-DD to DD-MM-YYYY", () => {
    expect(formatDateToApi("2026-07-01")).toBe("01-07-2026");
  });

  it("converts with single-digit day and month", () => {
    expect(formatDateToApi("2026-01-05")).toBe("05-01-2026");
  });

  it("handles end of year", () => {
    expect(formatDateToApi("2026-12-31")).toBe("31-12-2026");
  });

  it("handles start of year", () => {
    expect(formatDateToApi("2026-01-01")).toBe("01-01-2026");
  });
});
