"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isGoogleSignInEnabled, signInWithGoogle } from "@/lib/auth";
import { Button } from "@/components/ui/button";

/**
 * "Continue with Google" + an "or" divider. Renders nothing until Supabase is
 * configured, and hides itself when Supabase says the Google provider is switched off
 * (otherwise the click lands on Supabase's raw "provider is not enabled" JSON).
 */
export default function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let live = true;
    isGoogleSignInEnabled().then((on) => { if (live) setEnabled(on); });
    return () => { live = false; };
  }, []);

  if (!isSupabaseConfigured || !enabled) return null;

  const handleClick = async () => {
    setError("");
    setLoading(true);
    try {
      if (!(await isGoogleSignInEnabled())) {
        setEnabled(false);
        return;
      }
      await signInWithGoogle(); // redirects the whole page to Google on success
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't start Google sign-in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400 dark:text-white/40" aria-hidden>
        <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        or
        <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
      </div>
      <Button variant="outline" size="lg" onClick={handleClick} loading={loading} className="w-full gap-3">
        {!loading && (
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
        )}
        {loading ? "Redirecting to Google…" : "Continue with Google"}
      </Button>
      {error && (
        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
