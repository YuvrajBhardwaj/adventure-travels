import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

// shadcn/ui-style Button, wired to the site's forest palette (no Radix dependency).
// `default` is emerald moss for ordinary actions (it reads on snow-white and on the dark forest chrome); `lime` is the one main action on a screen
// (hero, navbar "Book a trek", finder), and always carries dark text.
// Links that look like buttons use buttonVariants(...) on the <a>/<Link>.
const baseButtonVariants = cva(
  // `liquid-glass` (globals.css): specular rim, sheen and soft shadow on every button.
  "liquid-glass inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        default:
          "bg-moss text-white hover:bg-emerald-800",
        lime: "bg-lime text-forest-deep hover:bg-lime-strong",
        // Frosted glass: a light tint that blurs what's behind it, with the same rim and sheen.
        outline:
          "liquid-glass-clear border border-slate-400/70 bg-white/55 text-slate-800 hover:bg-white/75 dark:border-white/20 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15",
        ghost: "text-slate-700 shadow-none before:opacity-0 hover:bg-slate-100 hover:before:opacity-100 dark:text-slate-200 dark:hover:bg-white/10",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        link: "text-moss underline-offset-4 shadow-none before:hidden hover:underline active:scale-100 dark:text-emerald-400",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "default", size: "default" },
  }
);

/** cva plus tailwind-merge, so a caller's `className` (e.g. `bg-white`) replaces the variant's own class instead of competing with it. */
const buttonVariants = (options?: Parameters<typeof baseButtonVariants>[0]) => cn(baseButtonVariants(options));

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof baseButtonVariants> {
  /** Shows a spinner before the label, sets aria-busy and blocks further presses. */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", loading = false, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
