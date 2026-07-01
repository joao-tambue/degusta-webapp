"use client"

import { TrendingUp } from "lucide-react"
import { Pie, PieChart } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

import { useAdminSources } from "@/hooks/useAdminSources"
import { ChartPieSkeleton } from "@/components/sales-analistics/components/chart-pie-skeleton"

export function ChartPieSources() {
  const { data, isLoading } = useAdminSources()

  if (isLoading) {
    return <ChartPieSkeleton />
  }

  if (!data) {
    return (
      <div className="bg-white w-full max-w-full py-4 px-4 sm:py-5 rounded-lg flex items-center justify-center h-[300px]">
        <p className="text-gray-400 text-sm">Nenhum dado disponível</p>
      </div>
    )
  }

  const chartConfig: ChartConfig = data.reduce(
    (acc, item, index) => {
      acc[item.name] = {
        label: item.name,
        color: `var(--chart-${index + 1})`,
      }
      return acc
    },
    {
      value: { label: "Total" },
    } as ChartConfig
  )

  return (
    <Card className="flex flex-col w-full max-w-full sm:max-w-[280px] md:max-w-[320px] lg:max-w-[360px] mx-auto">

      <CardHeader className="items-center pb-2 text-center">
        <CardTitle className="text-base sm:text-lg">
          Origem dos pedidos
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Distribuição por canal
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="
            mx-auto
            w-full
            max-w-[200px]
            sm:max-w-[230px]
            md:max-w-[260px]
            aspect-square
          "
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              label
              outerRadius="80%"
              strokeWidth={2}
            />

          </PieChart>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex-col gap-1 sm:gap-2 text-xs sm:text-sm text-center">
        <div className="flex items-center justify-center gap-1 font-medium">
          Canais mais ativos
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-snug">
          Baseado no total acumulado
        </div>
      </CardFooter>
    </Card>
  )
}
