import Link from "@/components/Link";
import Price from "@/components/Price";
import { courses, type Course } from "@/data/courses";

const ratio = (c: Course) => c.instructorRatio?.match(/(\d+):1/)?.[1];
const lastSkill = (c: Course) => c.milestones?.[c.milestones.length - 1]?.skill;
const withStay = (c: Course) => c.tiers?.[0]?.priceFull;

/**
 * Every snow course on one screen, for "ski or snowboard, one week or two?". All cells come from
 * src/data/courses.ts. A table on desktop; on phones each course is a short block of the same facts.
 */
export default function CourseCompare() {
  const rows: { label: string; cell: (c: Course) => React.ReactNode }[] = [
    { label: "Start from", cell: (c) => c.level },
    { label: "Length", cell: (c) => c.duration },
    { label: "By the end you can", cell: (c) => lastSkill(c) ?? "See the course page" },
    { label: "Students per instructor", cell: (c) => (ratio(c) ? `Up to ${ratio(c)}` : "Small groups, daily one-to-one time") },
    { label: "Price", cell: (c) => <Price inr={c.tiers?.[0]?.priceBase ?? c.price} /> },
    {
      label: "With stay and meals",
      cell: (c) => {
        const full = withStay(c);
        return full ? <Price inr={full} /> : "One price for the course";
      },
    },
  ];
  const name = (c: Course) => (
    <Link
      href={`/courses/${c.slug}`}
      className="inline-block py-2.5 font-heading text-lg font-semibold leading-tight text-slate-900 underline decoration-sky-400 decoration-2 underline-offset-4 hover:decoration-sky-700"
    >
      {c.name}
    </Link>
  );

  return (
    <section aria-labelledby="compare-h" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 md:pb-24 lg:px-8">
      <h2 id="compare-h" className="font-heading text-3xl font-semibold tracking-[-0.02em] text-slate-900 sm:text-4xl">Compare the courses</h2>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Skiing and snowboarding are separate courses, so pick one. One week gets you started; two weeks take you onto steeper runs.
      </p>

      <div className="mt-8 hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left text-[15px]">
          <thead>
            <tr className="align-bottom">
              <th scope="col" className="w-[14%] pb-4 pr-4"><span className="sr-only">Fact</span></th>
              {courses.map((c) => (
                <th key={c.slug} scope="col" className="pb-4 pr-5 font-normal">{name(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-slate-300 align-top">
                <th scope="row" className="py-4 pr-4 text-sm font-medium text-slate-600">{r.label}</th>
                {courses.map((c) => (
                  <td key={c.slug} className="py-4 pr-5 leading-snug tabular-nums text-slate-900">{r.cell(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* The cards above already carry level, length and price, so phones open this on demand. */}
      <details className="mt-5 lg:hidden">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-slate-900 underline decoration-sky-400 decoration-2 underline-offset-4">
          Show all {courses.length} courses, fact by fact
        </summary>
      <ul className="mt-3 divide-y divide-slate-300 border-y border-slate-300">
        {courses.map((c) => (
          <li key={c.slug} className="pb-5 pt-2.5">
            <h3>{name(c)}</h3>
            <dl className="mt-1 grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] sm:grid-cols-3">
              {rows.map((r) => (
                <div key={r.label} className={r.label.startsWith("By the end") ? "col-span-2 sm:col-span-3" : undefined}>
                  <dt className="text-xs font-medium text-slate-600">{r.label}</dt>
                  <dd className="mt-0.5 leading-snug tabular-nums text-slate-900">{r.cell(c)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      </details>
    </section>
  );
}
