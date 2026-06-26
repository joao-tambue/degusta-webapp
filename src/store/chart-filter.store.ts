"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export type ChartFilterValue = "daily" | "weekly" | "monthly" | "annual"

type ChartFilterState = {
  filter: ChartFilterValue
  setFilter: (filter: ChartFilterValue) => void
}

export const useChartFilterStore = create<ChartFilterState>()(
  persist(
    (set) => ({
      filter: "weekly",
      setFilter: (filter) => set({ filter }),
    }),
    {
      name: "chart-filter-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
)