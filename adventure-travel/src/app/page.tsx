"use client";

import dynamic from "next/dynamic";
import ClimbHook from "@/components/ClimbHook";
import AscentHero from "@/components/AscentHero";
import TheRange from "@/components/TheRange";
import WhyTrekWithUs from "@/components/WhyTrekWithUs";
import SnowSchool from "@/components/SnowSchool";
import CampingBand from "@/components/CampingBand";
import VideoShowcase from "@/components/VideoShowcase";
import StoriesTestimonials from "@/components/StoriesTestimonials";
import CallToActionV2 from "@/components/CallToActionV2";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import MobileDock from "@/components/MobileDock";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";
import WelcomeChooser from "@/components/WelcomeChooser";
import { Skeleton } from "@/components/ui/skeleton";

const FAQV2 = dynamic(() => import("@/components/FAQV2"), {
  loading: () => (
    <div className="bg-background py-section">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <Skeleton className="h-40 rounded-2xl lg:col-span-4" />
        <Skeleton className="h-64 rounded-2xl lg:col-span-8" />
      </div>
    </div>
  ),
});

// Home page order (Dec 2026): what we run, then why to trust it, then snow and camping, so all
// three products show and a buyer's doubts are answered early. Skills Academy lives on /activities, restricted-area treks on /treks, and "how it works" on /faq. The
// Kuari Pass scroll story was removed at the owner's request; the trek page has the itinerary.
// "Which trek is right for you?" (FindYourTrek) was removed in polish pass 3: the hero finder
// already picks by level, and Where to today? and The range both list every trek.
export default function Home() {
  return (
    <SmoothScrollProvider>
      <main className="relative overflow-x-clip">
        <AscentHero />
        <div className="relative z-10">
          <ClimbHook />
          <WelcomeChooser />
          <WhyTrekWithUs />
          <SnowSchool />
          <CampingBand className="py-section" />
          <TheRange />
          <StoriesTestimonials />
          <VideoShowcase />
          <FAQV2 />
          <CallToActionV2 />
        </div>
        {/* Tablets and desktop keep the round WhatsApp button; phones get the dock instead. */}
        <FloatingWhatsApp className="max-md:hidden" />
        <MobileDock />
      </main>
    </SmoothScrollProvider>
  );
}
