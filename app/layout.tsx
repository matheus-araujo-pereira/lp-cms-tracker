import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FALLBACK_SITE_SETTINGS } from "@/lib/fallback-data";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: FALLBACK_SITE_SETTINGS.seo_title,
  description: FALLBACK_SITE_SETTINGS.seo_description,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: FALLBACK_SITE_SETTINGS.brand_name,
    title: FALLBACK_SITE_SETTINGS.seo_title,
    description: FALLBACK_SITE_SETTINGS.seo_description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}
