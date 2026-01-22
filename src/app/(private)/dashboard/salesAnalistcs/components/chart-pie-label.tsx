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
import { ChartPieSkeleton } from "@/components/skeletons/chart-pie-skeleton"

export function ChartPieSources() {
  const { data, isLoading } = useAdminSources()

  if (isLoading) {
    return <ChartPieSkeleton />
  }

  const chartConfig: ChartConfig = data!.reduce(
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
    <Card className="flex flex-col max-h-[510px] h-full w-full max-w-[250px]">
      <CardHeader className="items-center pb-0">
        <CardTitle>Origem dos pedidos</CardTitle>
        <CardDescription>Distribuição por canal</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              label
            />
          </PieChart>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium">
          Canais mais ativos <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground">
          Baseado no total acumulado
        </div>
      </CardFooter>
    </Card>
  )
}
