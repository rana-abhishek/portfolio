import type { Metadata } from "next";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const websiteId = `${siteUrl}/#website`;
  const profilePageId = `${siteUrl}/#profilepage`;
  const personId = `${siteUrl}/#person`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: "Abhishek Rana — The AI Frontend Review",
        publisher: {
          "@id": personId,
        },
      },
      {
        "@type": "ProfilePage",
        "@id": profilePageId,
        url: siteUrl,
        isPartOf: {
          "@id": websiteId,
        },
        mainEntity: {
          "@id": personId,
        },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: PORTFOLIO_DATA.identity.name,
        alternateName: ["Abhishek Rana (rana-abhishek)"],
        jobTitle: PORTFOLIO_DATA.identity.title,
        description: PORTFOLIO_DATA.hero.subheadline,
        url: siteUrl,
        worksFor: {
          "@type": "Organization",
          name: "BlinkRx",
          alternateName: "Blink Health",
        },
        sameAs: [
          PORTFOLIO_DATA.identity.github,
          PORTFOLIO_DATA.identity.linkedin,
        ],
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: PORTFOLIO_DATA.identity.education.institution,
        },
        knowsAbout: [
          "AI Frontend Engineering",
          "React",
          "Next.js",
          "Server-Sent Events (SSE)",
          "Redis",
          "Node.js",
          "Technical SEO",
          "Web Performance",
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioShell />
    </>
  );
}
