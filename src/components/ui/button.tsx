import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/** shadcn's button chrome (box, focus ring, press nudge), shared by the stock variants only. */
const chrome =
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4"

const buttonVariants = cva(
  "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: `${chrome} bg-primary text-primary-foreground hover:bg-primary/80`,
        outline: `${chrome} border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50`,
        secondary: `${chrome} bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground`,
        ghost: `${chrome} hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50`,
        destructive: `${chrome} bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40`,
        link: `${chrome} text-primary underline-offset-4 hover:underline`,

        // Site styles: bare text/icon controls in the portfolio's own look.
        // No box or padding (size defaults to "none"); focus uses the global ink ring.
        /** Icon control (theme toggle, social links): body colour, ink on hover, 44px tap target. */
        quiet:
          "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center text-body transition-colors duration-200 hover:text-indicator",
        /** Site header nav item: mono caps; `data-active="true"` marks the current page or section with an ink underline. */
        nav: "relative inline-flex min-h-11 cursor-pointer items-center font-mono text-xs tracking-[0.1em] whitespace-nowrap text-body uppercase transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-transparent after:transition-colors hover:text-strong hover:after:bg-line-strong data-[active=true]:text-strong data-[active=true]:after:h-0.5 data-[active=true]:after:bg-brand",
        /** Primary text link with an arrow: ink. */
        "brand-link":
          "group inline-flex items-center gap-2 text-[15px] font-medium text-brand transition-colors duration-200 hover:text-brand-hover",
        /** Mobile drawer nav item: a full-width serif row under a hairline; `data-active="true"` = ink with an ink rule. */
        "drawer-nav":
          "relative flex min-h-14 w-full cursor-pointer items-center border-b border-line font-serif text-2xl text-heading transition-colors duration-200 before:absolute before:top-1/2 before:-left-6 before:h-6 before:w-0.5 before:-translate-y-1/2 before:bg-transparent hover:text-brand data-[active=true]:text-brand data-[active=true]:before:bg-brand",
        /** Secondary text link with an arrow: heading colour, ink on hover. */
        "heading-link":
          "group inline-flex items-center gap-2 text-[15px] font-medium text-heading transition-colors duration-200 hover:text-brand",
        /** Equal-weight choice (cookie banner's Accept / Reject): hairline box, mono caps, ink fill on hover, 44px tall. */
        choice:
          "inline-flex min-h-11 cursor-pointer items-center justify-center border border-line-strong px-4 font-mono text-xs tracking-[0.1em] whitespace-nowrap text-strong uppercase transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-page",
        /** List row that opens something (education projects): full width under a hairline, left-aligned; children use `group-hover:` (title turns ink). */
        row: "group flex min-h-12 w-full cursor-pointer items-center gap-3 border-b border-line py-2.5 text-left md:gap-3.5",
        /** Archive row: a full-width button (content sets the columns), surface fill on hover; children use `group-hover:` (title turns ink). */
        "archive-row":
          "group flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors duration-200 hover:bg-surface md:gap-5 md:px-2 md:py-3",
        /** Show more / show fewer toggle: mono caps in ink, 44px tap target. */
        disclosure:
          "inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 font-mono text-xs tracking-[0.06em] whitespace-nowrap text-brand uppercase transition-colors duration-200 hover:text-brand-hover",
        /** Footer text link (Privacy): mono, faint, ink on hover, 44px tap target. */
        "footer-link":
          "inline-flex min-h-11 cursor-pointer items-center font-mono text-xs text-faint underline-offset-4 transition-colors duration-200 hover:text-strong hover:underline",
        /** Filter chip (blog topics): mono, hairline box, 36px tall; `data-active="true"` = heading fill. */
        chip: "inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-line-strong px-3 font-mono text-xs text-body transition-colors duration-200 hover:border-strong hover:text-strong data-[active=true]:border-heading data-[active=true]:bg-heading data-[active=true]:text-page",
        /** Page number (blog pagination): a 44px mono square; `data-active="true"` = heading fill. */
        page: "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center border border-line-strong font-mono text-xs text-body transition-colors duration-200 hover:border-strong hover:text-strong data-[active=true]:border-heading data-[active=true]:bg-heading data-[active=true]:text-page",
        /** The floating Ask button: a 56px brand square holding a chat icon (a close icon, a little smaller, while the chat is open). */
        ask: "group inline-flex size-14 cursor-pointer items-center justify-center bg-brand text-page transition-colors duration-200 hover:bg-brand-hover [&_svg]:size-6 aria-expanded:[&_svg]:size-5",
        /** Square ink icon button, 44px: the Ask panel's Send and Stop. */
        send: "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center bg-strong text-page transition-colors duration-200 hover:bg-brand disabled:cursor-not-allowed disabled:bg-line-strong [&_svg]:size-4",
        /** Main sign-in action (/admin/sign-in's passkey): full width, 52px, brand fill, sans. */
        "sign-in":
          "inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 bg-brand px-4 text-[15px] font-medium text-page transition-colors duration-200 hover:bg-brand-hover [&_svg]:size-4.5",
        /** Other sign-in action (/admin/sign-in's GitHub): as `sign-in`, but a hairline box that turns ink on hover. */
        "sign-in-outline":
          "inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 border border-line-strong px-4 text-[15px] font-medium text-strong transition-colors duration-200 hover:border-strong [&_svg]:size-4.5",
        /** Admin sidebar link: sans, 44px, body colour; `data-active="true"` = surface fill, strong text and a brand rule on the left. */
        rail: "relative inline-flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3.5 text-[15px] whitespace-nowrap text-body transition-colors duration-200 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-transparent hover:text-strong data-[active=true]:bg-surface data-[active=true]:text-strong data-[active=true]:before:bg-brand",
        /** Footer index entry (the footer's link columns): sans, heading colour, ink on hover, 32px tall. */
        "footer-index":
          "group inline-flex min-h-8 cursor-pointer items-center gap-1 text-left text-[15px] text-heading transition-colors duration-200 hover:text-brand",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        /** No box: the content sets the size. Default for the site variants. */
        none: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const siteVariants = new Set(["quiet", "nav", "drawer-nav", "brand-link", "heading-link", "footer-link", "footer-index", "chip", "page", "choice", "row", "archive-row", "disclosure", "ask", "send", "sign-in", "sign-in-outline", "rail"])

function Button({
  className,
  variant = "default",
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const resolvedSize = size ?? (siteVariants.has(variant ?? "default") ? "none" : "default")

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={resolvedSize}
      className={cn(buttonVariants({ variant, size: resolvedSize, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
