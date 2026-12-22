import Link from "@/components/Link";
import { Snowflake } from "lucide-react";
import { SKI_TERMS } from "@/data/cancellationPolicy";
import { cn } from "@/lib/utils";

const PROMISE = SKI_TERMS.find((t) => t.title === "No snow, no loss")!;

/** The Snow School's strongest term, where people decide. The wording lives in the cancellation policy data. */
export default function NoSnowNote({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-3 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-200", className)}>
      <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" strokeWidth={1.75} aria-hidden />
      <div>
        <p className="font-heading text-lg font-semibold leading-tight text-foreground">{PROMISE.title}</p>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {PROMISE.text}{" "}
          <Link href="/cancellation-policy" className="font-semibold text-sky-800 underline underline-offset-2">
            Read the terms
          </Link>
        </p>
      </div>
    </div>
  );
}
