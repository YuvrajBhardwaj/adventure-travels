"use client";

import { useEffect, useState } from "react";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import { Mountain, Search, Snowflake } from "lucide-react";
import { searchAll } from "@/lib/searchIndex";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { BrandIcon } from "@/components/BrandIcon";
import { cn } from "@/lib/utils";

const WHATSAPP = "https://wa.me/917817912062?text=Hi%20Himalayan%20Arc%20Adventure%2C%20I%27d%20like%20to%20know%20more%20about%20your%20treks.";

const ITEM =
  "flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-medium text-white/85 transition-[background-color,color,transform] duration-150 ease-out hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime motion-reduce:transition-none motion-reduce:active:scale-100";

/**
 * Phones (home page): one floating forest-glass dock for treks, search, the Snow School and
 * WhatsApp, in place of separate floating buttons. It appears once the hero's own buttons
 * have scrolled away, and sits clear of the iPhone home bar.
 */
export default function MobileDock() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The dock only exists below `md`; close the sheet if the window grows past it.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open]);

  const results = searchAll(query);
  const shown = visible && !open;

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <nav
          aria-label="Quick links"
          aria-hidden={!shown || undefined}
          inert={!shown || undefined}
          className={cn(
            "glass-forest fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[72] mx-auto flex max-w-sm items-stretch gap-1 rounded-2xl p-1.5 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-opacity",
            shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
          )}
        >
          <Link href="/treks" className={ITEM}>
            <Mountain className="h-5 w-5" aria-hidden />
            Treks
          </Link>
          <SheetTrigger asChild>
            <button type="button" className={ITEM}>
              <Search className="h-5 w-5" aria-hidden />
              Search
            </button>
          </SheetTrigger>
          <Link href="/courses" className={ITEM}>
            <Snowflake className="h-5 w-5" aria-hidden />
            Snow School
          </Link>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={cn(ITEM, "liquid-glass bg-lime text-forest-deep hover:bg-lime-strong hover:text-forest-deep")}>
            <BrandIcon brand="whatsapp" className="h-5 w-5" />
            WhatsApp
          </a>
        </nav>

        {/* Focus lands in the field when the sheet opens (Radix autofocus) and returns to the button on close. */}
        <SheetContent
          side="bottom"
          title="Search treks"
          hideTitle
          tone="light"
          className="px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-14 md:hidden"
        >
          <form
            action="/treks"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/treks${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
            }}
            className="relative"
          >
            <label htmlFor="sticky-search" className="sr-only">Search for Treks / Trips</label>
            <Input
              id="sticky-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for Treks / Trips..."
              autoComplete="off"
              className="h-12 pl-4 pr-14"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg bg-forest text-white transition-colors duration-150 ease-out hover:bg-moss"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          {query.trim() && (
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-100 bg-white p-1">
              {results.length > 0 ? (
                results.map((r) => (
                  <Link
                    key={r.href}
                    href={r.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm text-foreground transition-colors duration-150 ease-out hover:bg-glacier active:bg-glacier"
                  >
                    <span className="font-medium">{r.name}</span>
                    <span className="flex-shrink-0 text-xs text-muted">{r.sub}</span>
                  </Link>
                ))
              ) : (
                <Link
                  href={`/treks?search=${encodeURIComponent(query.trim())}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3.5 py-3 text-sm text-muted transition-colors duration-150 ease-out hover:bg-glacier active:bg-glacier"
                >
                  No matches. See all treks filtered by &ldquo;{query.trim()}&rdquo;
                </Link>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
