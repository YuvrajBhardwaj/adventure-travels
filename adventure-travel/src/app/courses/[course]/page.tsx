import type { Metadata } from "next";
import { formatRupees } from "@/lib/utils";
import Link from "@/components/Link";
import { courses, type Course } from "@/data/courses";
import { absoluteUrl, fitDescription, fitTitle, ORGANIZATION_ID, pageMetadata, SITE_URL } from "@/lib/seo";
import { guidesAbout } from "@/data/guides";
import { placeLd } from "@/data/places";
import { shareImage } from "@/lib/shareImage";
import CourseDetailClient from "./CourseDetailClient";


/** "From …" sentence that matches the tiers: their base price excludes stay and meals. */
function priceSentence(course: Course): string {
  if (!course.tiers?.length) return `From ${formatRupees(course.price)} per person.`;
  const base = Math.min(...course.tiers.map((t) => t.priceBase));
  const full = Math.min(...course.tiers.map((t) => t.priceFull));
  return `From ${formatRupees(base)} for training only, or ${formatRupees(full)} with stay and meals.`;
}

export function generateStaticParams() {
  return courses.map((course) => ({ course: course.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ course: string }> }): Promise<Metadata> {
  const { course: slug } = await params;
  const course = courses.find((c) => c.slug === slug);
  if (!course) return { title: "Course Not Found" };

  return pageMetadata({
    title: fitTitle(`${course.name} in Auli`),
    description: fitDescription([
      course.shortDescription,
      priceSentence(course),
      `${course.duration} in ${course.location}, ${course.dates}.`,
    ]),
    path: `/courses/${course.slug}`,
    ...shareImage(`course-${course.slug}`),
    imageAlt: `${course.name}, Himalayan snow sports in Auli`,
    type: "article",
  });
}

export default async function CourseDetailPage({ params }: { params: Promise<{ course: string }> }) {
  const { course: slug } = await params;
  const course = courses.find((c) => c.slug === slug);

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Course Not Found</h1>
          <Link href="/courses" className="text-sky-600 hover:underline">
            Back to All Courses
          </Link>
        </div>
      </div>
    );
  }

  const url = absoluteUrl(`/courses/${course.slug}`);
  const days = Number.parseInt(course.duration, 10);
  // Our own Auli photos only (local files), cover first.
  const images = [course.image, ...(course.gallery ?? [])]
    .filter((src, i, all) => src.startsWith("/") && all.indexOf(src) === i)
    .slice(0, 6)
    .map(absoluteUrl);
  // No aggregateRating: the old fixed 4.9 / 150 on every course had no collected reviews behind it.
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        "@id": `${url}#course`,
        name: course.name,
        description: course.description,
        url,
        image: images,
        educationalLevel: course.level,
        provider: { "@id": ORGANIZATION_ID },
        offers: {
          "@type": "Offer",
          url,
          category: "Paid",
          price: course.price,
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          validFrom: new Date().toISOString(),
        },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "Onsite",
          location: placeLd("auli"),
          ...(Number.isFinite(days) && { courseWorkload: `P${days}D` }),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Courses", item: absoluteUrl("/courses") },
          { "@type": "ListItem", position: 3, name: course.name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {/* The page's one <main> landmark (axe landmark-one-main / region). */}
      <main id="main">
        <CourseDetailClient course={course} />
        <section aria-labelledby="course-guides" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <h2 id="course-guides" className="font-heading text-2xl font-medium tracking-[-0.02em] text-slate-900 sm:text-3xl">Guides</h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
            {guidesAbout("auli").filter((g) => !g.trekSlug).map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="inline-flex min-h-11 items-center font-semibold text-sky-800 hover:underline">{g.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
