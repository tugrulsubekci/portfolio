import * as React from "react"
import { cn } from "cn"

const textareaVariants = {
  default: "",
  /** Site style: square, strong hairline on the page colour, ink border on focus (the global ink ring stays). */
  site: "rounded-none border-line-strong bg-page text-strong placeholder:text-faint focus-visible:border-brand focus-visible:ring-0 dark:bg-page",
  /** Borderless and transparent: the Ask panel's question field (its form marks focus with a brand rule). */
  ask: "min-h-11 resize-none rounded-none border-0 bg-transparent px-0 py-3 text-[15px] text-strong shadow-none placeholder:text-faint focus-visible:ring-0 dark:bg-transparent",
} as const

function Textarea({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"textarea"> & { variant?: keyof typeof textareaVariants }) {
  return (
    <textarea
      data-slot="textarea"
      data-variant={variant}
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        textareaVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
