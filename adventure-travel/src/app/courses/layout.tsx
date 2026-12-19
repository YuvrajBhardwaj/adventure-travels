import type { ReactNode } from "react";

/**
 * Snow School pages (/courses and every course). The marker switches the whole site, navbar and
 * footer included, to the "chill" glacier theme in globals.css (`html:has([data-snow-page])`).
 * It is in the static HTML, so the theme is right on first paint, and moving between the Snow
 * School and the rest of the site cross-fades the colours.
 */
export default function SnowSchoolLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <span data-snow-page hidden />
      {children}
    </>
  );
}
