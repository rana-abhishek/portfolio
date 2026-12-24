import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { PORTFOLIO_DATA } from "@/data/portfolio";

const description =
  "What abhishekrana.dev collects when you visit, use the contact form or ask the copilot, and which services process it.";

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    url: "/privacy",
    title: "Privacy — Abhishek Rana",
    description,
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — Abhishek Rana",
    description,
    images: ["/opengraph-image"],
  },
};

const heading = "rv-serif mt-10 break-after-avoid text-2xl sm:text-3xl leading-tight";
const link = "text-[var(--rv-accent)] underline underline-offset-4";

export default function PrivacyPage() {
  const { email } = PORTFOLIO_DATA.identity;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16 text-[var(--rv-ink)]">
        <nav aria-label="Breadcrumb" className="rv-kicker">
          <Link href="/" className="underline-offset-4 hover:underline">
            Home
          </Link>{" "}
          / Privacy
        </nav>
        <h1 className="rv-serif mt-3 text-4xl sm:text-5xl">Privacy.</h1>
        <p className="rv-kicker mt-3">
          Last updated <time dateTime="2026-12-24">Dec 24, 2026</time>
        </p>

        <div className="space-y-4 leading-relaxed">
          <p className="mt-6">
            This is the personal site of Abhishek Rana. There are no accounts and
            no ads, and I do not sell your data. This page explains what is
            collected and why.
          </p>

          <h2 className={heading}>Contact form</h2>
          <p>
            When you send a note, your name, message, chosen topic and email
            address (if you give one) are sent to my inbox through Resend, an
            email service. I use them to read and answer your note. I keep notes
            for up to 12 months, unless we are still in touch.
          </p>

          <h2 className={heading}>AI copilot</h2>
          <p>
            Questions you ask the copilot are sent to this site&apos;s server and
            on to Google Gemini, an AI service, which handles them under its own
            terms. If Gemini is not available, the answer is built from my
            portfolio content alone. Please do not enter confidential
            information, including in job descriptions you paste.
          </p>

          <h2 className={heading}>Analytics</h2>
          <p>
            I use two services to see which parts of the site are useful and to
            find errors. They use cookies or similar browser storage, and receive
            details such as pages visited, device and browser type, and
            approximate location.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>PostHog</strong> records page views, sections viewed, clicks
              on links and buttons (including their text and link address), form
              submissions (not what you type) and errors. Session recording is
              turned off. See the{" "}
              <a href="https://posthog.com/privacy" className={link}>
                PostHog privacy policy
              </a>
              .
            </li>
            <li>
              <strong>Microsoft Clarity</strong> records how pages are used, such
              as clicks, scrolling and mouse movement, as heatmaps and session
              replays. It starts after you first interact with a page. See the{" "}
              <a
                href="https://privacy.microsoft.com/privacystatement"
                className={link}
              >
                Microsoft privacy statement
              </a>
              .
            </li>
          </ul>
          <p>
            I set the site up not to send your name, email address, message or
            copilot conversation to these services. In Clarity replays, the forms
            you type in, the copilot conversation and the contact confirmation
            are masked.
          </p>
          <p>
            Some content blockers stop these services, but not always, because
            PostHog data is sent through this site&apos;s own address. Turning off
            JavaScript stops both, but interactive features will not work.
          </p>

          <h2 className={heading}>Hosting and saved settings</h2>
          <p>
            The site is hosted on Vercel, which processes technical data such as
            IP addresses to deliver and protect it. If you switch between the
            light and dark theme, your choice is saved in your own browser.
          </p>

          <h2 className={heading}>Google Search Console</h2>
          <p>
            I use a private tool, Portfolio Search Reports, to read this
            site&apos;s own search statistics from Google Search Console. Only I
            sign in to it. It only reads data, does not access visitors&apos;
            Google accounts, and its data is used only to improve this site.
          </p>

          <h2 className={heading}>Your choices</h2>
          <p>
            To ask what I hold about you, or to have it corrected or deleted,
            email{" "}
            <a href={`mailto:${email}`} className={link}>
              {email}
            </a>
            .
          </p>
        </div>
      </main>
    </>
  );
}
