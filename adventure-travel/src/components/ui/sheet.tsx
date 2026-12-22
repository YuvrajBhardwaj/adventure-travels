"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING, transition } from "@/lib/motion";
import {
  CloseButton,
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
  useDialogState,
  useInheritedTone,
} from "./dialog";
import { useSheetPull } from "./sheet-pull";

/** Edge drawer: the Dialog primitive, slid in with the sheet spring. Bottom sheets have a grabber
 *  along the top: pull or flick it down to close, or catch the sheet while it is still moving. */
export const Sheet = Dialog;
export const SheetTrigger = DialogTrigger;
export const SheetClose = DialogClose;
export const SheetTitle = DialogTitle;
export const SheetDescription = DialogDescription;

type Side = "right" | "left" | "bottom" | "top";

const SIDES: Record<Side, string> = {
  right: "inset-y-0 right-0 h-full w-[min(88vw,420px)] rounded-l-2xl border-l",
  left: "inset-y-0 left-0 h-full w-[min(88vw,420px)] rounded-r-2xl border-r",
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] w-full rounded-t-2xl border-t",
  top: "inset-x-0 top-0 max-h-[100dvh] w-full rounded-b-2xl border-b",
};

const OFFSCREEN: Record<Side, { x?: string; y?: string }> = {
  right: { x: "100%" },
  left: { x: "-100%" },
  bottom: { y: "100%" },
  top: { y: "-100%" },
};

type SheetContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
  "title" | "asChild" | "forceMount"
> & {
  side?: Side;
  title?: React.ReactNode;
  description?: React.ReactNode;
  hideTitle?: boolean;
  tone?: "auto" | "light" | "dark";
  hideClose?: boolean;
  closeClassName?: string;
  /** iOS-style "pop": grow out of the control that opened it (this CSS transform-origin,
   *  e.g. "top right" for a menu button) instead of sliding in from the edge. */
  popFrom?: string;
  /** Classes for the dimmed backdrop, e.g. a lighter one so a glass sheet shows the page through it. */
  overlayClassName?: string;
};

export function SheetContent({
  side = "right",
  title,
  description,
  hideTitle = false,
  tone = "auto",
  hideClose = false,
  closeClassName,
  popFrom,
  overlayClassName,
  className,
  children,
  ...props
}: SheetContentProps) {
  const { open, setOpen } = useDialogState();
  const reduce = useReducedMotion();
  const { anchorRef, dark } = useInheritedTone(tone, open);
  const { panelRef, y: pullY, grabber } = useSheetPull(() => setOpen(false));
  const pullable = side === "bottom" && !popFrom;
  // The way out is the way in, on the same spring, so reopening mid-close just turns it around.
  const away = reduce ? { opacity: 0 } : popFrom ? { opacity: 0, scale: 0.4 } : OFFSCREEN[side];
  const here = reduce ? { opacity: 1 } : popFrom ? { opacity: 1, scale: 1 } : { x: 0, y: 0 };

  return (
    <>
      <span ref={anchorRef} hidden />
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <div className={cn(dark && "dark")}>
              <DialogOverlay className={overlayClassName} />
              <DialogPrimitive.Content
                asChild
                forceMount
                aria-describedby={description ? undefined : props["aria-describedby"]}
                {...props}
              >
                <motion.div
                  className={cn(
                    "fixed z-[151] flex flex-col overflow-y-auto overscroll-contain border-slate-200 bg-white text-slate-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] outline-none dark:border-white/10 dark:bg-navy-deep dark:text-white",
                    SIDES[side],
                    className
                  )}
                  ref={panelRef}
                  style={popFrom ? { transformOrigin: popFrom } : pullable ? { y: pullY } : undefined}
                  initial={away}
                  animate={here}
                  exit={away}
                  transition={
                    reduce ? transition("base") : popFrom ? { ...SPRING.pop, opacity: transition("base", "inOut") } : SPRING.sheet
                  }
                >
                  {pullable && grabber}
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
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </>
  );
}
