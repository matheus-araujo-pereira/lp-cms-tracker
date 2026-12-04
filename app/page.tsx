import type { Metadata } from "next";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { LandingSectionsGrid } from "@/components/LandingSectionsGrid";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { Navbar } from "@/components/Navbar";
import { PortfolioSection } from "@/components/PortfolioSection";
import { TrackingProvider } from "@/components/TrackingProvider";
import { TrackingScripts } from "@/components/TrackingScripts";
import { FALLBACK_LANDING_SECTIONS } from "@/lib/fallback-data";
import { getLandingPageData } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getLandingPageData();

  return {
    title: settings.seo_title || settings.brand_name,
    description: settings.seo_description,
    openGraph: {
      title: settings.seo_title || settings.brand_name,
      description: settings.seo_description,
      siteName: settings.brand_name,
      locale: "pt_BR",
      type: "website",
    },
    alternates: {
      canonical: "/",
    },
  };
}

export default async function HomePage() {
  const { settings, sections, cases, dataSource } = await getLandingPageData();

  const heroSection =
    sections.find((item) => item.key === "hero") ??
    sections[0] ??
    FALLBACK_LANDING_SECTIONS[0];

  const remainingSections = sections.filter(
    (item) => item.id !== heroSection.id
  );

  const prePortfolioSections = remainingSections.filter(
    (item) => item.key !== "cta_final" && item.sort_order <= 3
  );
  const postPortfolioSections = remainingSections.filter(
    (item) => item.key === "cta_final" || item.sort_order > 3
  );

  return (
    <TrackingProvider
      config={{
        metaPixelId: settings.meta_pixel_id,
        gaMeasurementId: settings.ga_measurement_id,
        datalayerEnabled: settings.datalayer_enabled,
        whatsappNumber: settings.whatsapp_number,
        whatsappDefaultMsg: settings.whatsapp_default_msg,
      }}
    >
      <TrackingScripts
        metaPixelId={settings.meta_pixel_id}
        gaMeasurementId={settings.ga_measurement_id}
        datalayerEnabled={settings.datalayer_enabled}
      />

      <Navbar brandName={settings.brand_name} />

      <main className="flex-1">
        <HeroSection
          section={heroSection}
          settings={settings}
          dataSource={dataSource}
        />

        <LandingSectionsGrid sections={prePortfolioSections} />

        <PortfolioSection cases={cases} />

        <LandingSectionsGrid sections={postPortfolioSections} />

        <LeadCaptureForm />
      </main>

      <Footer settings={settings} dataSource={dataSource} />

      <FloatingWhatsApp />
    </TrackingProvider>
  );
}
