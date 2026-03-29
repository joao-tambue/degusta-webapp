import { Card, CardContent, CardHeader } from "@/components/ui/card"

export function ChartPieSkeleton() {
  return (
    <Card className="flex flex-col animate-pulse">
      <CardHeader className="items-center pb-4">
        <div className="h-5 w-40 bg-gray-300 rounded" />
        <div className="h-4 w-32 bg-gray-200 rounded mt-2" />
      </CardHeader>

      <CardContent className="flex justify-center items-center">
        <div className="w-[220px] h-[220px] rounded-full bg-gray-200" />
      </CardContent>
    </Card>
  )
}