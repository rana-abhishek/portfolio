import { PORTFOLIO_DATA } from "@/data/portfolio";
import { PortfolioShell } from "@/components/PortfolioShell";
import { getSiteUrl } from "@/lib/site-url";

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: PORTFOLIO_DATA.identity.name,
      jobTitle: PORTFOLIO_DATA.identity.title,
      url: siteUrl,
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
