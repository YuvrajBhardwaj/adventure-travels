import type { MetadataRoute } from "next";
import { treks } from "@/data/treks";
import { courses } from "@/data/courses";
import { TOURS } from "@/data/tours";
import { guides } from "@/data/guides";
import { CAMPS } from "@/data/camps";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const BASE = SITE_URL;

/** Our own photos (files under public/), for Google Images; stock (Unsplash) shots are left out. */
const ownImages = (...srcs: (string | undefined)[]) => {
  const own = [...new Set(srcs.filter((src): src is string => !!src && src.startsWith("/")))];
  return own.length ? { images: own.map(absoluteUrl) } : {};
};

const STATIC_ROUTES = [
  { url: BASE, changeFrequency: "weekly" as const, priority: 1.0 },
  { url: `${BASE}/treks`, changeFrequency: "weekly" as const, priority: 0.9 },
  { url: `${BASE}/treks-from-joshimath`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/winter-treks-uttarakhand`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/tours`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/courses`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/destinations`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/activities`, changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/camping`, changeFrequency: "monthly" as const, priority: 0.8, ...ownImages("/assets/camping/camp-12.jpg", ...CAMPS.map((c) => c.image)) },
  { url: `${BASE}/contact`, changeFrequency: "yearly" as const, priority: 0.5 },
  { url: `${BASE}/faq`, changeFrequency: "monthly" as const, priority: 0.7 },
  { url: `${BASE}/cancellation-policy`, changeFrequency: "yearly" as const, priority: 0.3 },
  { url: `${BASE}/terms`, changeFrequency: "yearly" as const, priority: 0.3 },
  { url: `${BASE}/privacy`, changeFrequency: "yearly" as const, priority: 0.3 },
];

const TREK_ROUTES = treks.map((trek) => ({
  url: `${BASE}/treks/${trek.slug}`,
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(trek.image),
}));

const COURSE_ROUTES = courses.map((course) => ({
  url: `${BASE}/courses/${course.slug}`,
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(course.image, ...(course.gallery ?? [])),
}));

const TOUR_ROUTES = TOURS.map((tour) => ({
  url: `${BASE}${tour.href}`,
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(tour.image),
}));

const GUIDE_ROUTES = [
  { url: `${BASE}/guides`, changeFrequency: "monthly" as const, priority: 0.6 },
  ...guides.map((guide) => ({
    url: `${BASE}/guides/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    ...ownImages(guide.image),
  })),
];

// lastModified only where we know the real date (guides). The old build-time stamp on every page
// told Google that everything changed on each deploy, which makes it ignore the field.
export default function sitemap(): MetadataRoute.Sitemap {
  return [...STATIC_ROUTES, ...TREK_ROUTES, ...COURSE_ROUTES, ...TOUR_ROUTES, ...GUIDE_ROUTES];
}
