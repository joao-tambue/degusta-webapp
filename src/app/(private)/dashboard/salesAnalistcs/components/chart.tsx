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

import { useState } from "react"
import { useAdminStats } from "@/hooks/useAdminStats"
import { ChartFilter } from "./chart-filter"
import { ChartSkeleton } from "@/components/skeletons/chart-skeleton"

const chartConfig: ChartConfig = {
  dinheiro: {
    label: "K",
  },
}

export function ChartItem() {
  const [filter, setFilter] = useState<"monthly" | "annual">("monthly")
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

  return (
    <div className="bg-white w-full max-w-[790px] p-4 max-h-[510px] h-full rounded-lg flex flex-col gap-5">
      
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#FF8901] rounded-full" />
          <h1>Atualizações de pedidos</h1>
        </div>

        <div className="flex items-center gap-3">
          <ChartFilter value={filter} onChange={setFilter} />

          <div className="flex items-center gap-1 text-sm font-semibold cursor-pointer">
            <p>View details</p>
            <ArrowRight size={16} />
          </div>
        </div>
      </div>

      <section className="h-[310px] w-full">
        <ChartContainer config={chartConfig} className="h-full w-full">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickFormatter={formatNumber}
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
