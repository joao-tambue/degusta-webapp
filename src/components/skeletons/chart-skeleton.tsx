export function ChartSkeleton() {
  return (
    <div className="bg-white w-full p-4 rounded-lg flex flex-col gap-5 animate-pulse">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-gray-300 rounded-full" />
          <div className="h-4 w-40 bg-gray-300 rounded" />
        </div>

        <div className="flex items-center gap-3">
          <div className="h-8 w-24 bg-gray-300 rounded" />
          <div className="h-4 w-20 bg-gray-300 rounded" />
        </div>
      </div>

      {/* Chart area */}
      <div className="h-[310px] w-full bg-gray-200 rounded" />
    </div>
  )
}