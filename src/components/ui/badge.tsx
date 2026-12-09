import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        /** Site style: mono tech tag with a hairline border. */
        tag: "h-[22px] rounded-[2px] border-line-strong bg-transparent px-[7px] font-mono text-[11px] font-normal tracking-[0.04em] text-body",
        /** Site style: SLO status on /stats. Mono caps in a hairline box; ink when met. */
        met: "h-[22px] rounded-[2px] border-brand bg-transparent px-[7px] font-mono text-[11px] font-normal tracking-[0.08em] text-brand uppercase",
        /** Site style: SLO missed. */
        missed: "h-[22px] rounded-[2px] border-danger bg-transparent px-[7px] font-mono text-[11px] font-normal tracking-[0.08em] text-danger uppercase",
        /** Site style: not enough data yet. */
        pending: "h-[22px] rounded-[2px] border-line-strong bg-transparent px-[7px] font-mono text-[11px] font-normal tracking-[0.08em] text-faint uppercase",
        /** Site style: something that went wrong (an Ask reply that failed, on /admin). */
        alert: "h-[22px] rounded-[2px] border-danger bg-transparent px-[7px] font-mono text-[11px] font-normal tracking-[0.08em] text-danger uppercase",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
