"use client";

import Link from "next/link";
import { useState } from "react";
import { CLIENT_PORTFOLIO_DATA as PORTFOLIO_DATA } from "@/data/portfolio-client";
import { trackEvent } from "@/lib/analytics";
import { useShell } from "./ShellContext";

const topicDrafts = {
  project: {
    label: "Build a Project",
    blurb:
      "Have an AI product, interactive web app, or frontend architecture challenge you want to bring to life? Tell me a bit about what you're building.",
    draft:
      "Hi Abhishek — I have a project idea I'd love to build together. Would you be open to a quick 20-minute chat this week to talk through scope and architecture?",
  },
  coffee: {
    label: "Grab a Coffee",
    blurb:
      "In Gurugram / Delhi or up for a virtual coffee? I'm always happy to meet builders, trade notes on AI UX, or talk shop.",
    draft:
      "Hey Abhishek — would love to grab a coffee (virtual or around Gurugram/Delhi) and swap notes on AI interfaces, React, and frontend engineering.",
  },
  hiring: {
    label: "Hiring / Role",
    blurb:
      "Looking for a Senior or Staff AI Frontend Engineer to lead frontend delivery? Let's connect.",
    draft:
      "Hi Abhishek — we're hiring for a Senior/Staff AI Frontend role and were impressed by your work on real-time SSE systems and AI dashboards. Are you free for an intro call?",
  },
};

export function ContactSection() {
  const { copiedEmail, copyEmail } = useShell();
  const [contactTopic, setContactTopic] = useState<"project" | "coffee" | "hiring">("project");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactResult, setContactResult] = useState<{
    confirmation: string;
    mailtoUrl: string;
    delivered?: boolean;
  } | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          topic: contactTopic,
          message: contactMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data.error || "Something went wrong. Please try again.");
      } else {
        setContactResult({
          confirmation: data.confirmation,
          mailtoUrl: data.mailtoUrl,
          delivered: Boolean(data.delivered),
        });
        trackEvent("contact_submitted", {
          topic: contactTopic,
          delivered: Boolean(data.delivered),
        });
      }
    } catch {
      setContactError("Could not reach the server. You can email me directly below.");
    } finally {
      setContactSending(false);
    }
  };

  return (
  <section
    id="contact"
    className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
  >
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5 space-y-5">
        <div>
          <div className="rv-kicker text-[var(--rv-emerald)]">
            05 • GET IN TOUCH
          </div>
          <h2 className="rv-serif mt-2 text-3xl sm:text-4xl text-[var(--rv-ink)]">
            Let&apos;s build something together.
          </h2>
          <p className="mt-3 text-sm text-[var(--rv-muted)] leading-relaxed">
            Have a product you want to build, a frontend challenge you&apos;d like to talk through, or simply want to grab a coffee? Reaching out takes 30 seconds—pick whatever channel is easiest for you.
          </p>
        </div>

        <div className="divide-y divide-[var(--rv-rule)] border-y border-[var(--rv-rule)]">
          <div className="flex items-center justify-between py-3 gap-3">
            <div>
              <div className="rv-kicker">Email</div>
              <a
                href={`mailto:${PORTFOLIO_DATA.identity.email}?subject=${encodeURIComponent("Let's connect — Portfolio")}`}
                onClick={() => trackEvent("contact_channel_clicked", { channel: "email" })}
                className="text-sm font-medium text-[var(--rv-ink)] hover:text-[var(--rv-accent)] underline underline-offset-4"
              >
                {PORTFOLIO_DATA.identity.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => copyEmail(PORTFOLIO_DATA.identity.email, "contact_section")}
              className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-accent)] hover:border-[var(--rv-accent)] transition cursor-pointer shrink-0"
            >
              {copiedEmail ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="flex items-center justify-between py-3 gap-3">
            <div>
              <div className="rv-kicker">Phone / WhatsApp</div>
              <a
                href="tel:+918130186161"
                onClick={() => trackEvent("contact_channel_clicked", { channel: "phone" })}
                className="text-sm font-medium text-[var(--rv-ink)] hover:text-[var(--rv-accent)]"
              >
                {PORTFOLIO_DATA.identity.phone}
              </a>
            </div>
            <a
              href="https://wa.me/918130186161?text=Hi%20Abhishek%2C%20saw%20your%20portfolio%20and%20would%20love%20to%20connect!"
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent("contact_channel_clicked", { channel: "whatsapp" })}
              className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-emerald)] hover:border-[var(--rv-emerald)] transition shrink-0"
            >
              WhatsApp ↗
            </a>
          </div>

          <div className="flex items-center justify-between py-3 gap-3">
            <div>
              <div className="rv-kicker">Profiles</div>
              <div className="text-sm text-[var(--rv-muted)]">
                Connect on LinkedIn or browse code on GitHub
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <a
                href={PORTFOLIO_DATA.identity.linkedin}
                target="_blank"
                rel="me noopener noreferrer"
                onClick={() => trackEvent("contact_channel_clicked", { channel: "linkedin" })}
                className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition"
              >
                LinkedIn ↗
              </a>
              <a
                href={PORTFOLIO_DATA.identity.github}
                target="_blank"
                rel="me noopener noreferrer"
                onClick={() => trackEvent("contact_channel_clicked", { channel: "github" })}
                className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 30-Second Quick Note / Coffee / Project Form */}
      <div className="lg:col-span-7 border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="rv-kicker text-[var(--rv-accent)]">
            Start a Conversation
          </span>
          <button
            type="button"
            onClick={() => setContactMessage(topicDrafts[contactTopic].draft)}
            className="font-mono text-[11px] text-[var(--rv-accent)] hover:underline cursor-pointer"
          >
            <span aria-hidden="true">✦</span> Auto-draft message
          </button>
        </div>

        {/* Topic / Intent Pills */}
        <div className="flex flex-wrap gap-2 mb-3">
          {(["project", "coffee", "hiring"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={contactTopic === key}
              onClick={() => {
                setContactTopic(key);
                setContactResult(null);
              }}
              className={`border px-3 py-1.5 font-mono text-[11px] transition cursor-pointer ${
                contactTopic === key
                  ? "border-[var(--rv-accent)] bg-[var(--rv-accent)] text-[var(--rv-on-accent)]"
                  : "border-[var(--rv-rule)] bg-[var(--rv-wash)] text-[var(--rv-ink)] hover:border-[var(--rv-accent)]"
              }`}
            >
              {topicDrafts[key].label}
            </button>
          ))}
        </div>

        <p className="text-xs text-[var(--rv-muted)] mb-4">
          {topicDrafts[contactTopic].blurb}
        </p>

        {contactResult ? (
          <div data-clarity-mask="true" className="ph-no-capture rv-callout space-y-3">
            <div className="font-mono text-xs text-[var(--rv-emerald)]">
              <span aria-hidden="true">✓</span> {contactResult.confirmation}
            </div>
            <p className="text-xs text-[var(--rv-muted)]">
              {contactResult.delivered
                ? "Delivered directly to Abhishek's inbox. You can also open your email app or send a quick WhatsApp message."
                : "To deliver it straight from your inbox right now, click below—or send a quick WhatsApp message."}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {!contactResult.delivered && (
                // A button, not a link: Clarity records the href of clicked links, and this one holds the visitor's note.
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = contactResult.mailtoUrl;
                  }}
                  className="bg-[var(--rv-accent)] px-4 py-2 font-mono text-xs text-[var(--rv-on-accent)] hover:opacity-90 transition cursor-pointer"
                >
                  Open in Email App ↗
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setContactResult(null);
                  setContactMessage("");
                }}
                className="border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3 py-2 font-mono text-xs text-[var(--rv-ink)] hover:border-[var(--rv-accent)] cursor-pointer"
              >
                Write Another Note
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} data-clarity-mask="true" className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="sr-only">
                  Your name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your name"
                  className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="sr-only">
                  Your email (optional)
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Your email (optional)"
                  className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="sr-only">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder={topicDrafts[contactTopic].draft}
                className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2.5 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
              />
            </div>

            {contactError && (
              <div className="font-mono text-xs text-[var(--rv-amber)]">
                {contactError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[10px] text-[var(--rv-muted)]">
                Typically replies within 24 hours •{" "}
                <Link href="/privacy" className="underline underline-offset-4 hover:text-[var(--rv-accent)]">
                  Privacy
                </Link>
              </span>
              <button
                type="submit"
                disabled={contactSending}
                className="bg-[var(--rv-ink)] px-5 py-2.5 font-mono text-xs text-[var(--rv-paper)] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
              >
                {contactSending ? "Preparing..." : "Send Note →"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  </section>
  );
}
