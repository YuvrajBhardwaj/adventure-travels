/**
 * The sticky section tabs on trek and course pages (Overview, Dates, Itinerary, …): a floating
 * rounded bar inside the page's content edges, a small gap under the navbar, with a pill that
 * slides to the chosen tab (iOS segmented control). On phones the row scrolls sideways and
 * fades out at the right edge instead of showing an arrow, until it is scrolled to its end
 * (`markTabsEnd`, on the row's onScroll), so the last tab isn't faded.
 */
export const SECTION_TABS_BAR =
  "sticky top-[4.75rem] z-30 mb-8 rounded-2xl bg-white/90 p-1 shadow-[0_10px_30px_-18px_rgb(16_26_22/0.45)] ring-1 ring-slate-900/[0.07] backdrop-blur-md sm:top-[5.25rem]";

export const SECTION_TABS_SCROLL =
  "overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:not-data-[at-end]:[mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]";

export function markTabsEnd(e: { currentTarget: HTMLElement }) {
  const row = e.currentTarget;
  row.toggleAttribute("data-at-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
}

export const SECTION_TAB =
  "relative isolate min-h-10 pointer-coarse:min-h-11 whitespace-nowrap rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 sm:px-4 sm:text-sm";
