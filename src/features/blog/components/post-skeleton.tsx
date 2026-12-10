import { cn } from "cn";

import { Separator } from "@/shared/components/ui/separator";

const Bar = ({ className }: { className: string }) => (
  <div className={cn("bg-muted animate-pulse rounded-md", className)} />
);

/** Mirrors the post page layout so streaming in the post doesn't shift it. */
export const PostSkeleton = () => (
  <div aria-hidden>
    <Bar className="h-5 w-24" />

    <div className="mt-6 flex flex-col gap-6">
      <Bar className="h-11 w-4/5 md:h-14" />

      <div className="flex flex-col gap-2">
        <Bar className="h-6 w-full" />
        <Bar className="h-6 w-2/3" />
      </div>

      <div className="flex items-center gap-3">
        <div className="bg-muted size-7 animate-pulse rounded-full" />
        <Bar className="h-5 w-48" />
      </div>
    </div>

    <Separator className="my-10" />

    <div className="flex flex-col gap-3">
      <Bar className="h-5 w-full" />
      <Bar className="h-5 w-full" />
      <Bar className="h-5 w-5/6" />
      <Bar className="h-5 w-3/4" />
    </div>
  </div>
);
