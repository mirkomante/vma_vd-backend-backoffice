import { Skeleton } from '@/components/ui/skeleton'

export function MenuFormLoadingState() {
  return (
    <div
      className="absolute inset-x-0 top-20 bottom-20 z-10 flex flex-col gap-5 bg-background px-4 py-5"
      role="status"
      aria-label="Caricamento"
    >
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-9 w-2/3" />
    </div>
  )
}
