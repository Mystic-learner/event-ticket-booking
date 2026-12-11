const pulse = 'animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none'

export function EventCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-line bg-surface">
      <div className="aspect-[16/10] animate-pulse bg-surface-2 motion-reduce:animate-none" />
      <div className="space-y-3 p-4">
        <div className={`h-4 w-2/3 ${pulse}`} />
        <div className={`h-4 w-1/2 ${pulse}`} />
        <div className={`h-8 w-1/3 ${pulse}`} />
      </div>
      <div className="mx-5 border-t-2 border-dashed border-line" />
      <div className="flex gap-3 p-4">
        <div className={`h-11 w-32 ${pulse}`} />
        <div className={`h-11 flex-1 ${pulse}`} />
      </div>
    </div>
  )
}

export function BookingSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-card border border-line bg-surface">
      <div className="w-28 shrink-0 animate-pulse bg-surface-2 motion-reduce:animate-none" />
      <div className="flex-1 space-y-2 p-5">
        <div className={`h-5 w-1/2 ${pulse}`} />
        <div className={`h-4 w-1/3 ${pulse}`} />
        <div className={`h-4 w-1/4 ${pulse}`} />
      </div>
    </div>
  )
}
