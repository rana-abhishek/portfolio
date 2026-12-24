import { PORTFOLIO_DATA } from "@/data/portfolio";
import { NeuralCanvas } from "@/components/NeuralCanvas";

export function Hero() {
  const { hero } = PORTFOLIO_DATA;

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-[var(--rv-rule)] pb-12 pt-2 scroll-mt-8"
    >
      <NeuralCanvas />
      <div className="relative">
        <div className="inline-flex items-center gap-2 border border-[var(--rv-emerald)]/35 bg-[var(--rv-emerald-soft)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--rv-emerald)]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--rv-emerald)] motion-safe:animate-pulse" />
          {PORTFOLIO_DATA.identity.availability}
        </div>

        <div className="mt-7 max-w-3xl">
          <div className="rv-kicker text-[var(--rv-accent)] text-balance">
            01 • {PORTFOLIO_DATA.identity.name} • {hero.badge}
          </div>
          <h1 className="rv-serif mt-3 text-[clamp(40px,5vw,64px)] leading-[1.12] text-[var(--rv-ink)]">
            <span className="sr-only">
              {PORTFOLIO_DATA.identity.name} —{" "}
            </span>
            {hero.headline}
          </h1>
          <p className="mt-5 text-[16px] leading-[1.8] text-[var(--rv-muted)]">
            {hero.subheadline}
          </p>
        </div>

        <div className="rv-no-print mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#projects"
            className="bg-[var(--rv-accent)] px-5 py-2.5 font-mono text-xs text-[var(--rv-on-accent)] hover:opacity-90 transition"
          >
            See projects →
          </a>
          <a
            href="#copilot"
            className="border border-[var(--rv-accent)]/40 bg-[var(--rv-paper)] px-5 py-2.5 font-mono text-xs text-[var(--rv-accent)] hover:bg-[var(--rv-wash)] transition"
          >
            Ask the copilot →
          </a>
          <a
            href="/resume.pdf"
            download="Abhishek-Rana-Resume.pdf"
            className="border border-[var(--rv-rule)] px-5 py-2.5 font-mono text-xs text-[var(--rv-ink)] hover:bg-[var(--rv-wash)] transition"
          >
            Download CV
          </a>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hero.metrics.map((m) => (
            <div
              key={m.label}
              className="border-t border-[var(--rv-rule)] pt-4"
            >
              <div className="rv-kicker">{m.label}</div>
              <div className="rv-serif mt-1.5 text-[30px] leading-tight text-[var(--rv-accent)]">
                {m.value}
              </div>
              <div className="mt-1.5 text-xs text-[var(--rv-muted)] leading-relaxed">
                {m.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
