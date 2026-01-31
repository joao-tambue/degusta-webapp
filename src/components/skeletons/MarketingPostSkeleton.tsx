import { Card } from '../ui/card'
import { Skeleton } from '../ui/skeleton'

export function MarketingPostSkeleton() {
  return (
    <Card className="p-6 space-y-4">
      <Skeleton className="h-[140px] w-full rounded-md" />

      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>

      <Skeleton className="h-4 w-full" />

      <div className="flex gap-2">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 w-10" />
      </div>
    </Card>
  )
}