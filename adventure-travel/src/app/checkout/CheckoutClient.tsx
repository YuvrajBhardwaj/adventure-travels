"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "@/components/Link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CalendarDays, Lock, Smartphone, Users } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrency } from "@/contexts/CurrencyContext";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { claimBookings, type BookingStatus, type PaymentKind, type PaymentState } from "@/lib/auth";
import { treks, pricePerPerson } from "@/data/treks";
import { courses } from "@/data/courses";
import { formatPaise } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { advanceAmount, balanceDueDate, isAdvanceAllowed } from "@/lib/paymentRules";
import { transition } from "@/lib/motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeScope } from "@/components/ui/theme-scope";
import { PaymentStatus, type PaymentPhase } from "@/components/checkout/PaymentStatus";
import { TrustSection } from "@/components/checkout/TrustSection";
import UpiDirectPay from "@/components/UpiDirectPay";
import { PaymentChoice, type PaymentChoiceValue } from "@/components/PaymentChoice";

/* ─── Razorpay Checkout (loaded from their CDN, see loadRazorpay) ─── */
interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
interface RazorpayFailure {
  error?: { description?: string; reason?: string };
}
interface RazorpayInstance {
  open(): void;
  on(event: "payment.failed", cb: (r: RazorpayFailure) => void): void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay]");
    const script =
      existing ??
      Object.assign(document.createElement("script"), {
        src: "https://checkout.razorpay.com/v1/checkout.js",
        async: true,
      });
    script.dataset.razorpay = "1";
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("Couldn't load the payment window. Check your connection.")));
    if (!existing) document.body.appendChild(script);
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type Phase =
  | "loading"
  | "ready"
  | "creating"
  | "awaiting" // Razorpay window is open
  | PaymentPhase
  | "closed" // cancelled or refunded: nothing to pay
  | "unavailable"
  | "notfound";

const WHATSAPP = "https://wa.me/917817912062";

/** One shape for trek and course bookings. Amounts are paise. */
interface Payable {
  type: "trek" | "course";
  id: string;
  title: string;
  /** The trek or course slug, for analytics. */
  slug: string;
  startDate: string;
  persons: number | null;
  image?: string;
  /** Locked when booked. Null = a quote is needed. */
  total: number | null;
  amountPaid: number;
  paymentState: PaymentState;
  status: BookingStatus;
  balanceDueDate: string | null;
}

function toPayable(type: "trek" | "course", row: Record<string, unknown>): Payable {
  const base = {
    type,
    id: row.id as string,
    amountPaid: Number(row.amount_paid ?? 0),
    paymentState: ((row.payment_state as PaymentState | undefined) ?? "unpaid") as PaymentState,
    status: row.status as BookingStatus,
    balanceDueDate: (row.balance_due_date as string | null | undefined) ?? null,
  };
  if (type === "course") {
    const course = courses.find((c) => c.slug === row.course_slug);
    return {
      ...base,
      title: `${row.course_name}${row.package_name ? ` · ${row.package_name}` : ""}`,
      slug: String(row.course_slug ?? ""),
      startDate: row.preferred_date as string,
      persons: Number(row.group_size),
      image: course?.image,
      total: (row.amount as number | null) ?? null,
    };
  }
  const trek = treks.find((t) => t.slug === row.trek_slug);
  const groupSize = String(row.group_size ?? "").trim();
  const persons = /^\d+$/.test(groupSize) ? Number(groupSize) : null;
  // Bookings made before prices were locked at booking time have no amount yet; the server
  // prices them from the catalog on the first payment, so show the same estimate here.
  const unit = trek ? pricePerPerson(trek, row.room_sharing as string | null | undefined) : undefined;
  const legacy = row.amount == null && !row.quote_required && unit && persons && persons <= 10 ? unit * persons * 100 : null;
  return {
    ...base,
    title: `${row.trek_name}${row.room_sharing ? ` · ${row.room_sharing}` : ""}`,
    slug: String(row.trek_slug ?? ""),
    startDate: row.trek_date as string,
    persons,
    image: trek?.image,
    total: (row.amount as number | null) ?? legacy,
  };
}

/** What Google Analytics gets about a payment: the trip and the amount in rupees, nothing personal. */
const saleParams = (p: Payable, paise: number) => ({
  currency: "INR",
  value: paise / 100,
  items: [{ item_id: p.slug, item_name: p.title, item_category: p.type, price: paise / 100, quantity: 1 }],
});

/** Where the booking stands after a payment, read from the booking row itself. */
function describePaid(p: Payable) {
  return p.paymentState === "advance_paid" && p.total !== null
    ? `Advance received. The balance of ${formatPaise(p.total - p.amountPaid)} is due by ${longDate(p.balanceDueDate ?? balanceDueDate(p.startDate))}.`
    : "Paid in full. See you in the mountains!";
}

export default function CheckoutClient() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { converted, currency: displayCurrency } = useCurrency();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking"); // trek booking
  const courseId = searchParams.get("course"); // course booking
  const kindParam = searchParams.get("kind"); // "balance" from reminder emails, or a preselected choice
  const { user, loading: authLoading } = useAuth();

  const [payable, setPayable] = useState<Payable | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [choice, setChoice] = useState<PaymentChoiceValue>("full");
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [successDetail, setSuccessDetail] = useState<string | null>(null);

  const loadPayable = useCallback(async (): Promise<Payable | null> => {
    const supabase = createClient();
    if (!supabase) return null;
    const table = courseId ? "course_bookings" : "trek_bookings";
    const { data } = await supabase.from(table).select("*").eq("id", courseId ?? bookingId).maybeSingle();
    return data ? toPayable(courseId ? "course" : "trek", data) : null;
  }, [bookingId, courseId]);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  // Load the booking (RLS guarantees it's the signed-in user's).
  useEffect(() => {
    if (authLoading || !user) return;
    const supabase = createClient();
    if (!isSupabaseConfigured || !supabase) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("unavailable");
      return;
    }
    if (!bookingId && !courseId) {
      setPhase("notfound");
      return;
    }
    let cancelled = false;
    (async () => {
      // A course booked while signed out becomes ours once the verified email matches.
      if (courseId) await claimBookings().catch(() => {});
      const p = await loadPayable();
      if (cancelled) return;
      if (!p) {
        setPhase("notfound");
        return;
      }
      setPayable(p);
      if (p.paymentState === "fully_paid") {
        setSuccessDetail("This booking is paid in full. See you in the mountains!");
        setPhase("success");
      } else if (p.status === "cancelled" || p.paymentState === "refunded") {
        setPhase("closed");
      } else {
        const advanceOk = p.total !== null && isAdvanceAllowed(p.startDate, p.amountPaid);
        setChoice(kindParam === "full" || !advanceOk ? "full" : "advance");
        setPhase("ready");
        void loadRazorpay().catch(() => {}); // warm up so the first click is instant
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, bookingId, courseId, kindParam, loadPayable]);

  // What this payment is, and how much it charges now.
  const plan = useMemo(() => {
    if (!payable || payable.total === null) return null;
    const total = payable.total;
    const advanceAllowed = isAdvanceAllowed(payable.startDate, payable.amountPaid);
    const kind: PaymentKind = payable.paymentState === "advance_paid" ? "balance" : choice === "advance" && advanceAllowed ? "advance" : "full";
    const now = kind === "advance" ? advanceAmount(total) : total - payable.amountPaid;
    return { total, kind, now, advanceAllowed, advance: advanceAmount(total), dueDate: balanceDueDate(payable.startDate) };
  }, [payable, choice]);

  const accessToken = async () => {
    const supabase = createClient();
    const { data } = await supabase!.auth.getSession();
    return data.session?.access_token ?? "";
  };

  const confirmPayment = useCallback(
    async (resp: RazorpaySuccess, paidBefore: number) => {
      setPhase("processing");
      const startedAt = Date.now();
      try {
        await fetch("/api/verify-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${await accessToken()}` },
          body: JSON.stringify(resp),
        });
      } catch {
        /* network blip — the webhook still confirms it; we watch the booking below */
      }
      // The booking's payment state is the truth, whichever of verify-payment or the webhook applied it.
      let latest: Payable | null = null;
      for (let i = 0; i < 8; i++) {
        latest = await loadPayable();
        if (latest && latest.amountPaid > paidBefore) break;
        await sleep(2500);
      }
      // Keep the spinner up long enough to read as a deliberate step, not a flicker.
      await sleep(Math.max(0, 900 - (Date.now() - startedAt)));
      if (latest && latest.amountPaid > paidBefore) {
        setPayable(latest);
        setSuccessDetail(describePaid(latest));
        setPhase("success");
        track("purchase", { transaction_id: resp.razorpay_payment_id, ...saleParams(latest, latest.amountPaid - paidBefore) });
      } else {
        setPhase("pending");
      }
    },
    [loadPayable]
  );

  const startPayment = async () => {
    if (!payable || !plan) return;
    setError(null);
    setPhase("creating");
    try {
      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${await accessToken()}` },
        body: JSON.stringify({ bookingType: payable.type, bookingId: payable.id, kind: plan.kind }),
      });
      const order = await res.json().catch(() => ({}));
      // An earlier payment had gone through without us hearing; the server has just confirmed it.
      if (order.alreadyPaid) {
        const latest = await loadPayable();
        if (latest) {
          setPayable(latest);
          setSuccessDetail(describePaid(latest));
        }
        setPhase("success");
        return;
      }
      if (!res.ok) throw new Error(order.error || "We couldn't start the payment. Please try again.");
      await loadRazorpay();
      track("begin_checkout", saleParams(payable, order.amount));

      const paidBefore = payable.amountPaid;
      // The server holds the seats for this checkout until seatsHeldUntil; Razorpay closes
      // its window then, so nobody pays for seats that are no longer held.
      const holdSeconds = order.seatsHeldUntil
        ? Math.floor((new Date(order.seatsHeldUntil).getTime() - Date.now()) / 1000)
        : null;
      const rzp = new window.Razorpay!({
        ...(holdSeconds && holdSeconds > 60 ? { timeout: holdSeconds } : {}),
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Himalayan Arc Adventure",
        description: order.description,
        image: `${window.location.origin}/favicon.png`,
        prefill: order.prefill,
        theme: { color: "#12382A" }, // forest, the brand colour (Alpine Liquid Glass)
        // Google Pay / PhonePe / Paytm first (app on phones, QR on desktop), then any UPI app;
        // cards, netbanking and wallets stay available below. Live keys only: test mode simulates UPI.
        config: {
          display: {
            blocks: {
              gpay: {
                name: "Google Pay, PhonePe or Paytm",
                instruments: [{ method: "upi", apps: ["google_pay", "phonepe", "paytm"] }],
              },
              upi: { name: "Any UPI app or QR", instruments: [{ method: "upi" }] },
            },
            sequence: ["block.gpay", "block.upi"],
            preferences: { show_default_blocks: true },
          },
        },
        modal: { ondismiss: () => setPhase((p) => (p === "awaiting" ? "ready" : p)) },
        handler: (resp: RazorpaySuccess) => void confirmPayment(resp, paidBefore),
      });
      rzp.on("payment.failed", (r) => {
        setFailure(r.error?.description || r.error?.reason || null);
        setPhase("failed");
      });
      setPhase("awaiting");
      rzp.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setPhase("ready");
    }
  };

  const showStatus = phase === "processing" || phase === "success" || phase === "failed" || phase === "pending";
  const busy = phase === "creating" || phase === "awaiting";

  return (
    <ThemeScope>

      <main className="relative mx-auto max-w-lg px-4 pb-16 pt-28">
        <Link
          href="/dashboard"
          className="mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl text-sm font-medium text-slate-500 transition-colors duration-150 ease-out hover:text-slate-900 motion-reduce:transition-none dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          My bookings
        </Link>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transition("slow")}
        >
          {/* Alpine Liquid Glass: a quiet forest surface on the dark shell, lime only for the one Pay action. */}
          <Card className="overflow-hidden rounded-[28px] border-white/10 bg-white/[0.04] shadow-2xl shadow-black/30">
            <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-white/10 pb-4">
              <CardTitle className="flex items-center gap-2 whitespace-nowrap">
                <Lock className="h-4 w-4 text-lime" aria-hidden />
                Secure checkout
              </CardTitle>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Powered by Razorpay</span>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {phase === "loading" && (
                <div className="space-y-6" aria-busy="true">
                  <span className="sr-only">Loading checkout</span>
                  {/* Same shape as the loaded page: booking row, price summary, payment choice, Pay button. */}
                  <div className="flex gap-4">
                    <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
                    <div className="flex-1 space-y-2 pt-1">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-4 w-1/4" />
                    </div>
                  </div>
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                  </div>
                  <Skeleton className="h-14 w-full rounded-xl" />
                </div>
              )}

              {(phase === "unavailable" || phase === "notfound" || phase === "closed") && (
                <div className="space-y-4 py-4 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {phase === "unavailable"
                      ? "Online payments aren't available right now."
                      : phase === "notfound"
                        ? "We couldn't find that booking."
                        : payable?.paymentState === "refunded"
                          ? "This booking was refunded, so there's nothing to pay."
                          : "This booking was cancelled, so there's nothing to pay."}
                  </p>
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: phase === "closed" ? "outline" : "default" })}
                  >
                    {phase === "closed" ? "Questions? Message us on WhatsApp" : "Pay via WhatsApp instead"}
                  </a>
                </div>
              )}

              {payable && (
                <div className="flex gap-4">
                  {payable.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={payable.image} alt="" loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-1 ring-white/10" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold">{payable.title}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                      <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
                      {longDate(payable.startDate)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                      <Users className="h-4 w-4 shrink-0" aria-hidden />
                      {payable.persons ?? "—"} {payable.persons === 1 ? "person" : "persons"}
                    </p>
                  </div>
                </div>
              )}

              <AnimatePresence mode="wait" initial={false}>
                {showStatus ? (
                  <motion.div
                    key="status"
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduceMotion ? undefined : { opacity: 0 }}
                    transition={transition("base", "inOut")}
                  >
                    <PaymentStatus
                      phase={phase as PaymentPhase}
                      detail={phase === "success" ? successDetail : phase === "failed" ? failure : undefined}
                      onRetry={() => {
                        setFailure(null);
                        setPhase("ready");
                      }}
                    />
                    {(phase === "success" || phase === "pending") && (
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <Link href="/dashboard" className={buttonVariants({ className: "sm:flex-1" })}>
                          View my bookings
                        </Link>
                        <Link href="/treks" className={buttonVariants({ variant: "outline", className: "sm:flex-1" })}>
                          Explore more treks
                        </Link>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  (phase === "ready" || busy) &&
                  payable && (
                    <motion.div
                      key="pay"
                      initial={reduceMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={reduceMotion ? undefined : { opacity: 0 }}
                      transition={transition("base", "inOut")}
                      className="space-y-6"
                    >
                      {plan ? (
                        <>
                          <dl className="space-y-2 rounded-2xl bg-white/[0.05] p-4 text-sm ring-1 ring-white/10">
                            {payable.persons ? (
                              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <dt>
                                  {formatPaise(plan.total / payable.persons)} × {payable.persons} {payable.persons === 1 ? "person" : "persons"}
                                </dt>
                                <dd>{formatPaise(plan.total)}</dd>
                              </div>
                            ) : null}
                            {payable.amountPaid > 0 && (
                              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                                <dt>Advance paid</dt>
                                <dd>− {formatPaise(payable.amountPaid)}</dd>
                              </div>
                            )}
                            <div className="flex items-baseline justify-between border-t border-white/10 pt-3 text-base font-bold">
                              <dt>{plan.kind === "balance" ? "Balance to pay" : "Total"}</dt>
                              <dd className="font-heading text-2xl tabular-nums text-white">{formatPaise(plan.total - payable.amountPaid)}</dd>
                            </div>
                          </dl>

                          {plan.kind === "balance" ? (
                            <p className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-100">
                              Pay the balance of {formatPaise(plan.now)}
                              {payable.balanceDueDate ? ` by ${longDate(payable.balanceDueDate)}` : ""} to complete your booking.
                            </p>
                          ) : (
                            <PaymentChoice
                              total={plan.total}
                              advance={plan.advance}
                              advanceAllowed={plan.advanceAllowed}
                              balanceDueDate={plan.dueDate}
                              value={plan.kind === "advance" ? "advance" : "full"}
                              onChange={setChoice}
                              noun={payable.type}
                            />
                          )}

                          {converted && (
                            <p className="text-xs leading-snug text-slate-500 dark:text-slate-400">
                              The rest of the site shows estimates in {displayCurrency}. This is the exact amount you&apos;re
                              charged, in INR. Your card issuer converts it at their own rate.
                            </p>
                          )}

                          {error && (
                            <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300">
                              {error}
                            </p>
                          )}

                          {/* The page's single primary action: tallest, full width, strongest colour. */}
                          <Button
                            size="lg"
                            variant="lime"
                            className="h-auto min-h-14 w-full whitespace-normal rounded-2xl py-3 text-center text-base leading-snug shadow-lg shadow-black/30 focus-visible:ring-offset-navy-deep [&_svg]:h-5 [&_svg]:w-5"
                            onClick={() => void startPayment()}
                            disabled={busy}
                            loading={phase === "creating"}
                          >
                            {phase === "creating" ? (
                              "Preparing secure payment…"
                            ) : phase === "awaiting" ? (
                              "Complete payment in the Razorpay window"
                            ) : (
                              <>
                                <Smartphone className="h-5 w-5" aria-hidden />
                                Pay {formatPaise(plan.now)} with UPI
                              </>
                            )}
                          </Button>
                        </>
                      ) : (
                        <div className="space-y-3 text-center text-sm text-slate-600 dark:text-slate-300">
                          <p>This booking is priced individually, so we&apos;ll send you a quote.</p>
                          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
                            Get a group quote on WhatsApp
                          </a>
                        </div>
                      )}
                    </motion.div>
                  )
                )}
              </AnimatePresence>

              {/* Direct UPI to the owner, alongside Razorpay; confirmed by hand from the WhatsApp screenshot. */}
              {/* Never beside "Payment successful" or "Confirming": people would pay a second time. */}
              {plan && payable && !["processing", "success", "pending"].includes(phase) && <UpiDirectPay amountInr={plan.now / 100} reference={payable.id.slice(0, 8).toUpperCase()} />}

              <TrustSection />

              <ul className="space-y-1 rounded-2xl border border-white/10 p-4 text-xs leading-relaxed text-slate-300">
                {payable?.type === "course" ? (
                  <>
                    <li>Cancel 20+ days before the start: full refund. 10–19 days before: 50% refund.</li>
                    <li>Less than 10 days before: no refund, but one free date change in the same season.</li>
                    <li>Refunds take 7–14 working days.</li>
                    <li>If there&apos;s no snow, choose a free date change or a full refund.</li>
                  </>
                ) : (
                  // Treks keep the original terms (owner, 20 Nov 2026).
                  <>
                    <li>The 30% advance is non-refundable.</li>
                    <li>Cancel 25+ days before the start: 90% back, or 100% as a Trek Voucher. Less closer to the date.</li>
                    <li>Refunds take 7–14 working days. The 5% GST and a 3% processing charge aren&apos;t refunded.</li>
                    <li>Free change to another date of the same trip if you ask 7+ days before and that date has seats.</li>
                  </>
                )}
              </ul>

              <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                By paying you agree to our{" "}
                <Link href="/cancellation-policy" className="underline underline-offset-2 transition-colors duration-150 ease-out hover:text-slate-900 motion-reduce:transition-none dark:hover:text-white">
                  cancellation policy
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </ThemeScope>
  );
}
