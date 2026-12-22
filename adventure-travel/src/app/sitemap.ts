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
  { url: BASE, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
  { url: `${BASE}/treks`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
  { url: `${BASE}/treks-from-joshimath`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/winter-treks-uttarakhand`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/tours`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/courses`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/destinations`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/activities`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
  { url: `${BASE}/camping`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8, ...ownImages("/assets/camping/camp-12.jpg", ...CAMPS.map((c) => c.image)) },
  { url: `${BASE}/contact`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.5 },
  { url: `${BASE}/faq`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 },
  { url: `${BASE}/cancellation-policy`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 },
  { url: `${BASE}/terms`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 },
  { url: `${BASE}/privacy`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.3 },
];

const TREK_ROUTES = treks.map((trek) => ({
  url: `${BASE}/treks/${trek.slug}`,
  lastModified: new Date(),
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(trek.image),
}));

const COURSE_ROUTES = courses.map((course) => ({
  url: `${BASE}/courses/${course.slug}`,
  lastModified: new Date(),
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(course.image, ...(course.gallery ?? [])),
}));

const TOUR_ROUTES = TOURS.map((tour) => ({
  url: `${BASE}${tour.href}`,
  lastModified: new Date(),
  changeFrequency: "monthly" as const,
  priority: 0.8,
  ...ownImages(tour.image),
}));

const GUIDE_ROUTES = [
  { url: `${BASE}/guides`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
  ...guides.map((guide) => ({
    url: `${BASE}/guides/${guide.slug}`,
    lastModified: new Date(guide.updated),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    ...ownImages(guide.image),
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...STATIC_ROUTES, ...TREK_ROUTES, ...COURSE_ROUTES, ...TOUR_ROUTES, ...GUIDE_ROUTES];
}
