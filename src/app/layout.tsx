import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const playfair = localFont({
  src: [
    { path: "./fonts/playfair-display-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/playfair-display-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-playfair",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const dmSans = localFont({
  src: [
    { path: "./fonts/dm-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-dm-sans",
  adjustFontFallback: "Arial",
  display: "swap",
});

const dmMono = localFont({
  src: [{ path: "./fonts/dm-mono-400.woff2", weight: "400", style: "normal" }],
  variable: "--font-dm-mono",
  adjustFontFallback: false,
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Abhishek Rana | Senior AI Frontend Engineer • SDE III",
    template: "%s | Abhishek Rana",
  },
  description:
    "Interactive AI portfolio & technical review of Abhishek Rana (SDE III @ Tata 1MG, Ex-Nayan AI) — 7+ years building React, Next.js, real-time SSE + Redis systems, AI performance dashboards, and SEO-optimized web platforms.",
  keywords: [
    "Abhishek Rana",
    "AI Frontend Engineer",
    "Senior Software Engineer",
    "Tata 1MG",
    "Nayan Technologies",
    "React",
    "Next.js",
    "Server-Sent Events",
    "Redis",
    "Technical SEO",
  ],
  authors: [{ name: "Abhishek Rana", url: siteUrl }],
  creator: "Abhishek Rana",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Abhishek Rana — The AI Frontend Review",
    title: "Abhishek Rana | Senior AI Frontend Engineer • SDE III",
    description:
      "7+ years shipping React, real-time SSE + Redis alerting, AI monitoring dashboards, and high-SEO web applications.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abhishek Rana | Senior AI Frontend Engineer • SDE III",
    description:
      "SDE III @ Tata 1MG • Ex-Nayan AI • 7+ years crafting high-performance React, Next.js & real-time AI interfaces.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2ed" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="paper"
      className={`${playfair.variable} ${dmSans.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <AnalyticsProvider />
      </body>
    </html>
  );
}
