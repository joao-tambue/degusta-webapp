"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart } from "recharts"
import api from "@/services/api"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

// Configuração de cores para o chart
const colors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
]

export default function ChartPieDonutText() {
  const [chartData, setChartData] = React.useState<
    { source: string; total: number; fill: string }[]
  >([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchSources = async () => {
      try {
        const response = await api.get("/admin/sources/")
        const formattedData = response.data.map(
          (item: { source: string; total: number }, index: number) => ({
            source: item.source,
            total: item.total,
            fill: colors[index % colors.length],
          })
        )
        setChartData(formattedData)
      } catch (error) {
        console.error("Erro ao carregar fontes:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSources()
  }, [])

  const totalSources = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.total, 0)
  }, [chartData])

  if (loading) {
    return (
      <Card className="flex flex-col max-w-[300px] mx-auto w-full items-center justify-center py-10">
        <p className="text-muted-foreground">Carregando gráfico...</p>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col w-full sm:max-w-[320px] md:max-w-[360px] mx-auto">
      <CardHeader className="items-center pb-2 sm:pb-0 text-center">
        <CardTitle className="text-base sm:text-lg">
          Fontes de Origem
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Distribuição por plataforma
        </CardDescription>
      </CardHeader>


      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={
            Object.fromEntries(
              chartData.map((item) => [
                item.source,
                { label: item.source, color: item.fill },
              ])
            ) as ChartConfig
          }
          className="mx-auto w-full max-w-[240px] sm:max-w-[260px] md:max-w-[280px] aspect-square">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="total"
              nameKey="source"
              innerRadius={50}
              outerRadius="80%"
              strokeWidth={4}
            >

              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !("cx" in viewBox)) return null

                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-xl sm:text-2xl md:text-3xl font-bold"
                      >
                        {totalSources.toLocaleString()}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 20}
                        className="fill-muted-foreground text-xs sm:text-sm"
                      >
                        Total
                      </tspan>
                    </text>
                  )
                }}
              />

            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex-col gap-1 sm:gap-2 text-xs sm:text-sm text-center">
        <div className="text-muted-foreground leading-snug flex items-center gap-1">
          Mostrando total de fontes ativas
          <TrendingUp className="h-4 w-4" />
        </div>
      </CardFooter>

    </Card>
  )
}