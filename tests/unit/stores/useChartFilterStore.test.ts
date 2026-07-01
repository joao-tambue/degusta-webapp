import { useChartFilterStore } from "@/store/chart-filter.store";

beforeEach(() => {
  useChartFilterStore.setState({ filter: "weekly" });
});

describe("useChartFilterStore", () => {
  it("initializes with weekly filter", () => {
    expect(useChartFilterStore.getState().filter).toBe("weekly");
  });

  describe("setFilter", () => {
    it("changes filter to daily", () => {
      useChartFilterStore.getState().setFilter("daily");
      expect(useChartFilterStore.getState().filter).toBe("daily");
    });

    it("changes filter to monthly", () => {
      useChartFilterStore.getState().setFilter("monthly");
      expect(useChartFilterStore.getState().filter).toBe("monthly");
    });

    it("changes filter to annual", () => {
      useChartFilterStore.getState().setFilter("annual");
      expect(useChartFilterStore.getState().filter).toBe("annual");
    });

    it("changes filter back to weekly", () => {
      useChartFilterStore.getState().setFilter("monthly");
      useChartFilterStore.getState().setFilter("weekly");
      expect(useChartFilterStore.getState().filter).toBe("weekly");
    });
  });
});
