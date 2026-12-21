"use client";

import { useState, type ReactNode } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { absoluteUrl } from "@/lib/seo";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Share a page. Phones get their own share sheet (WhatsApp, Instagram, …); computers get a small
 * panel. Always shares the page's canonical address, so filters and private query values never leak.
 */
export default function ShareButton({
  title,
  text,
  path,
  label = "Share",
  className,
  children,
}: {
  title: string;
  /** One line that goes above the link in the message. */
  text?: string;
  path: string;
  /** Accessible name when `children` is only an icon. */
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const url = absoluteUrl(path);
  const message = text ? `${title}\n${text}` : title;
  const shared = (method: string) => track("share", { method, content_type: "page", item_id: path });

  const onClick = async () => {
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text, url });
        shared("device");
        return;
      } catch (e) {
        // Closing the phone's sheet is a choice, not an error.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    setCopied(null);
    setOpen(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("yes");
      shared("copy_link");
    } catch {
      setCopied("failed");
    }
  };

  const option =
    "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-slate-800 transition-colors duration-150 ease-out hover:bg-glacier active:bg-glacier";
  const enc = encodeURIComponent;

  return (
    <>
      <button type="button" onClick={onClick} aria-label={label} aria-haspopup="dialog" className={className}>
        {children ?? <Share2 className="h-5 w-5" aria-hidden />}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm" tone="light" title="Share this page" description={title}>
          <div className="px-3 pb-4">
            {/* data-share: these open WhatsApp and email to a friend, so they aren't enquiries to us. */}
            <a data-share href={`https://wa.me/?text=${enc(`${message}\n${url}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => shared("whatsapp")} className={option}>
              <BrandIcon brand="whatsapp" className="h-5 w-5 text-moss" /> WhatsApp
            </a>
            <a data-share href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer" onClick={() => shared("facebook")} className={option}>
              <BrandIcon brand="facebook" className="h-5 w-5 text-moss" /> Facebook
            </a>
            <a data-share href={`mailto:?subject=${enc(title)}&body=${enc(`${text ? `${text}\n\n` : ""}${url}`)}`} onClick={() => shared("email")} className={option}>
              <Mail className="h-5 w-5 text-moss" aria-hidden /> Email
            </a>
            <button type="button" onClick={copy} className={cn(option)}>
              {copied === "yes" ? <Check className="h-5 w-5 text-moss" aria-hidden /> : <Link2 className="h-5 w-5 text-moss" aria-hidden />}
              <span role="status">{copied === "yes" ? "Link copied" : copied === "failed" ? "Couldn't copy. Copy it from the address bar." : "Copy link"}</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
