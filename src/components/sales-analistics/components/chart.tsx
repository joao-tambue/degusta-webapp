'use client'

import { ArrowRight } from "lucide-react"
import {
  LineChart,
  CartesianGrid,
  Line,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

import { useAdminStats } from "@/hooks/useAdminStats"
import { ChartFilter } from "./chart-filter"
import { ChartSkeleton } from "@/components/sales-analistics/components/chart-skeleton"
import { useChartFilterStore } from "@/store/chart-filter.store"

const chartConfig: ChartConfig = {
  dinheiro: {
    label: "K",
  },
}

export function ChartItem() {
  const { filter, setFilter } = useChartFilterStore()
  const { data, isLoading } = useAdminStats(filter)

  function formatNumber(value: number): string {
    if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + "B"
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M"
    if (value >= 1_000) return (value / 1_000).toFixed(1) + "K"
    return value.toString()
  }

  if (isLoading) {
    return <ChartSkeleton />
  }

  if (!data) {
    return (
      <div className="bg-white w-full max-w-full py-4 px-4 sm:py-5 rounded-lg flex items-center justify-center h-[300px]">
        <p className="text-gray-400 text-sm">Nenhum dado disponível</p>
      </div>
    )
  }

  return (
    <div className="bg-white w-full max-w-full py-4 px-4 sm:py-5 rounded-lg flex flex-col gap-4 sm:gap-5">      
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#FF8901] rounded-full shrink-0" />
          <h1 className="text-sm sm:text-base font-semibold">
            Atualizações de pedidos
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ChartFilter value={filter} onChange={setFilter} />

          <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold cursor-pointer">
            <p>View details</p>
            <ArrowRight size={16} />
          </div>
        </div>
      </div>

      <section className="w-full h-[220px] sm:h-[260px] md:h-[300px]">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <LineChart data={data} className="w-full">
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12 }}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={formatNumber}
              tick={{ fontSize: 12 }}
            />


            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
              formatter={(v: number) => formatNumber(v)}
            />

            <Line
              type="basis"
              dataKey="value"
              stroke="#FF8901"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </section>
    </div>
  )
}
