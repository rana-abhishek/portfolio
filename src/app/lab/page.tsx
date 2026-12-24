import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { AiUxLab } from "@/components/AiUxLab";

export const metadata: Metadata = {
  title: "AI Frontend UX Lab",
  description:
    "Interactive benchmark: naive vs. RAF-batched LLM streaming, Zod-validated generative UI payloads, and RAG citation tracing.",
  alternates: { canonical: "/lab" },
  openGraph: {
    type: "website",
    url: "/lab",
    title: "AI Frontend UX Lab — Abhishek Rana",
  },
};

export default function LabPage() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16 text-[var(--rv-ink)]"
      >
        <nav aria-label="Breadcrumb" className="rv-kicker mb-6">
          <Link href="/" className="underline-offset-4 hover:underline">
            Home
          </Link>{" "}
          / Lab
        </nav>
        <AiUxLab />
        <p className="mt-10 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Link
            href="/#copilot"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            Ask the copilot
          </Link>
          <Link
            href="/writing"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            Read the write-ups
          </Link>
        </p>
      </main>
    </>
  );
}
