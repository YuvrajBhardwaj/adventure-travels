"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPRING, transition } from "@/lib/motion";
import { useIsPhone, useSheetPull } from "./sheet-pull";

/**
 * shadcn-style Dialog on @radix-ui/react-dialog (research R2): focus trap,
 * focus return, Escape and outside-click close, scroll lock and aria-modal come
 * from Radix; enter/exit is framer-motion via forceMount + AnimatePresence, so
 * closing mid-animation reverses smoothly. Sheet (sheet.tsx) shares the root.
 */

type Tone = "auto" | "light" | "dark";

type DialogState = { open: boolean; setOpen: (open: boolean) => void };
const DialogStateContext = React.createContext<DialogState>({ open: false, setOpen: () => {} });
export const useDialogState = () => React.useContext(DialogStateContext);

export function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [inner, setInner] = React.useState(defaultOpen);
  const isOpen = open ?? inner;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange]
  );
  const state = React.useMemo(() => ({ open: isOpen, setOpen }), [isOpen, setOpen]);

  // Focus return for dialogs opened by a plain button (Radix only returns focus to a
  // DialogTrigger). We remember the last element focused outside any dialog; that is the
  // opener when this dialog opens. 18 Nov test report: focus fell to <body> after the photo
  // viewer and the Info popup closed.
  const lastOutside = React.useRef<HTMLElement | null>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  const wasOpen = React.useRef(isOpen);
  React.useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const t = e.target;
      if (t instanceof HTMLElement && t !== document.body && !t.closest('[role="dialog"]')) lastOutside.current = t;
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);
  React.useEffect(() => {
    const opening = !wasOpen.current && isOpen;
    const closing = wasOpen.current && !isOpen;
    wasOpen.current = isOpen;
    if (opening) openerRef.current = lastOutside.current;
    if (!closing) return;
    const opener = openerRef.current;
    if (!opener) return;
    // Only step in when focus has nowhere better to be: on <body>, gone, or still in the closing dialog.
    const restore = () => {
      const active = document.activeElement;
      const lost = !active || active === document.body || !active.isConnected || !!active.closest('[role="dialog"]');
      if (lost && opener.isConnected) opener.focus({ preventScroll: true });
    };
    const frame = requestAnimationFrame(restore);
    const late = window.setTimeout(restore, 450); // again after the exit animation unmounts the content
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
    };
  }, [isOpen]);

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <DialogStateContext.Provider value={state}>{children}</DialogStateContext.Provider>
    </DialogPrimitive.Root>
  );
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogTitle({ className, ...props }: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-lg font-semibold tracking-[-0.01em] text-slate-900 dark:text-white", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("mt-1 text-sm text-muted dark:text-white/60", className)} {...props} />;
}

/**
 * The portal renders under <body>, outside any ThemeScope/DarkScope. With
 * tone="auto" the overlay copies the dark class of wherever it is declared.
 */
export function useInheritedTone(tone: Tone, open: boolean) {
  const anchorRef = React.useRef<HTMLSpanElement>(null);
  const [inherited, setInherited] = React.useState(false);
  React.useLayoutEffect(() => {
    if (open && tone === "auto") setInherited(Boolean(anchorRef.current?.closest(".dark")));
  }, [open, tone]);
  return { anchorRef, dark: tone === "dark" || (tone === "auto" && inherited) };
}

export function DialogOverlay({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Overlay asChild forceMount>
      <motion.div
        className={cn("fixed inset-0 z-[150] bg-slate-950/60 backdrop-blur-[2px]", className)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        // pointerEvents: the page takes taps the moment a dialog starts closing, not when it has gone.
        exit={{ opacity: 0, pointerEvents: "none" }}
        transition={transition("base", "inOut")}
      />
    </DialogPrimitive.Overlay>
  );
}

export function CloseButton({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Close
      aria-label="Close"
      className={cn(
        "absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors duration-150 ease-out hover:bg-slate-100 hover:text-slate-900 dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white",
        className
      )}
    >
      <X className="h-5 w-5" aria-hidden />
    </DialogPrimitive.Close>
  );
}

/** Where the last tap or click landed, so a dialog can grow out of what opened it. Null after a key press. */
let lastPress: { x: number; y: number } | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", (e) => (lastPress = { x: e.clientX, y: e.clientY }), { capture: true, passive: true });
  window.addEventListener("keydown", () => (lastPress = null), { capture: true, passive: true });
}

/** transform-origin at the last press, for a panel centred in the window. */
const originAtPress = () =>
  lastPress
    ? `calc(50% + ${Math.round(lastPress.x - window.innerWidth / 2)}px) calc(50% + ${Math.round(lastPress.y - window.innerHeight / 2)}px)`
    : "center";

const SIZES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-3xl",
  full: "h-full max-h-none w-full max-w-none rounded-none border-0 bg-transparent shadow-none dark:bg-transparent",
} as const;

type ContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  "title" | "asChild" | "forceMount"
> & {
  /** Visible heading; omit it and place a <DialogTitle> yourself for a custom header. */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean;
  size?: keyof typeof SIZES;
  tone?: Tone;
  /** "bottom": a sheet from the bottom edge on phones (pull its top down to close), centred from `sm` up. */
  placement?: "center" | "bottom";
  hideClose?: boolean;
  closeClassName?: string;
};

export function DialogContent({
  title,
  description,
  hideTitle = false,
  size = "md",
  tone = "auto",
  placement = "center",
  hideClose = false,
  closeClassName,
  className,
  children,
  ...props
}: ContentProps) {
  const { open, setOpen } = useDialogState();
  const reduce = useReducedMotion();
  const { anchorRef, dark } = useInheritedTone(tone, open);
  const phone = useIsPhone();
  const asSheet = placement === "bottom" && size !== "full" && phone;
  const { panelRef, y: pullY, grabber } = useSheetPull(() => setOpen(false));
  // Read once per opening, before the panel mounts, and kept so it closes back to the same place.
  const [origin, setOrigin] = React.useState("center");
  const [seenOpen, setSeenOpen] = React.useState(false);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (open) setOrigin(originAtPress());
  }

  const away = reduce ? { opacity: 0 } : asSheet ? { y: "100%" } : { opacity: 0, scale: size === "full" ? 0.9 : 0.94 };
  const here = reduce ? { opacity: 1 } : asSheet ? { y: 0 } : { opacity: 1, scale: 1 };

  return (
    <>
      <span ref={anchorRef} hidden />
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <div className={cn(dark && "dark")}>
              <DialogOverlay className={size === "full" ? "bg-slate-950/90 backdrop-blur-sm" : undefined} />
              <div
                className={cn(
                  "pointer-events-none fixed inset-0 z-[151] flex justify-center",
                  size === "full"
                    ? "items-stretch"
                    : placement === "bottom"
                      ? "items-end sm:items-center sm:p-6"
                      : "items-center p-4"
                )}
              >
                <DialogPrimitive.Content
                  asChild
                  forceMount
                  aria-describedby={description ? undefined : props["aria-describedby"]}
                  {...props}
                >
                  <motion.div
                    className={cn(
                      "pointer-events-auto relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] outline-none dark:border-white/10 dark:bg-navy-deep dark:text-white",
                      placement === "bottom" && size !== "full" && "max-h-[90dvh] rounded-b-none sm:rounded-b-2xl",
                      SIZES[size],
                      className
                    )}
                    ref={panelRef}
                    style={asSheet ? { y: pullY } : { transformOrigin: origin }}
                    initial={away}
                    animate={here}
                    exit={away}
                    transition={reduce ? transition("base", "inOut") : { ...SPRING.sheet, opacity: transition("base", "inOut") }}
                  >
                    {asSheet && grabber}
                    {title &&
                      (hideTitle ? (
                        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
                      ) : (
                        <div className="px-6 pb-2 pr-14 pt-6">
                          <DialogTitle>{title}</DialogTitle>
                          {description && <DialogDescription>{description}</DialogDescription>}
                        </div>
                      ))}
                    {description && hideTitle && (
                      <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
                    )}
                    {children}
                    {!hideClose && <CloseButton className={closeClassName} />}
                  </motion.div>
                </DialogPrimitive.Content>
              </div>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </>
  );
}
