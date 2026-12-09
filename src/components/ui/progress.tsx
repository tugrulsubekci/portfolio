"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Progress as ProgressPrimitive } from "radix-ui"

const progressVariants = cva("relative flex w-full items-center overflow-x-hidden", {
  variants: {
    variant: {
      /** shadcn's stock bar. */
      default: "h-1 rounded-full bg-muted",
      /** Site style: square hairline track for an error budget on /stats. */
      budget: "h-1.5 rounded-none bg-line",
    },
  },
  defaultVariants: { variant: "default" },
})

const indicatorVariants = cva("size-full flex-1 transition-all motion-reduce:transition-none", {
  variants: {
    tone: {
      default: "bg-primary",
      /** Budget used up, or an SLO missed. */
      danger: "bg-danger",
    },
  },
  defaultVariants: { tone: "default" },
})

function Progress({
  className,
  value,
  variant = "default",
  tone = "default",
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> &
  VariantProps<typeof progressVariants> &
  VariantProps<typeof indicatorVariants>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-variant={variant}
      className={cn(progressVariants({ variant }), className)}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={indicatorVariants({ tone })}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress, progressVariants }
