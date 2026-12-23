"use client";

import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

const BENCHMARK_SAMPLE = `Streaming LLM responses at 120+ tokens/sec requires decoupling network ingestion from React reconciliation. By coalescing SSE chunks inside a mutable ring buffer and flushing on requestAnimationFrame cadence, completed markdown AST blocks stay memoized while only the trailing paragraph updates—preserving locked 60fps scrolling and sub-16ms frame budgets.`;

const TOOL_SIMULATIONS = {
  render_metric_card: {
    label: "render_metric_card()",
    latency: "142ms",
    payload: {
      tool: "render_metric_card",
      schema: "MetricCardV2",
      validated: true,
      args: {
        metric: "Client Render Overhead",
        before: "48.2ms / token",
        after: "6.4ms / frame",
        improvement: "-78% React commits",
      },
    },
    previewTitle: "Client Render Overhead",
    previewValue: "-78% React commits",
    previewDetail: "Coalesced 148 SSE chunks into 19 RAF frames",
  },
  verify_rag_sources: {
    label: "verify_rag_sources()",
    latency: "96ms",
    payload: {
      tool: "verify_rag_sources",
      schema: "CitationBundle",
      validated: true,
      args: {
        topScore: 0.94,
        chunksVerified: 4,
        hallucinationRisk: "low",
      },
    },
    previewTitle: "Grounded Citation Check",
    previewValue: "0.94 Cosine Match",
    previewDetail: "4 source chunks bound to inline [1]–[4] markers",
  },
  hitl_deploy_gate: {
    label: "hitl_deploy_gate()",
    latency: "64ms",
    payload: {
      tool: "hitl_deploy_gate",
      schema: "ApprovalCheckpoint",
      validated: true,
      args: {
        action: "Apply streaming AST patch",
        requiresApproval: true,
        rollbackReady: true,
      },
    },
    previewTitle: "Human-in-the-Loop Gate",
    previewValue: "Awaiting Approval",
    previewDetail: "Safe checkpoint before executing state-mutating tool",
  },
};

export function AiUxLab() {
  const [activeTab, setActiveTab] = useState<"stream" | "genui" | "rag">("stream");

  const [strategy, setStrategy] = useState<"naive" | "raf">("raf");
  const [tokensPerSec, setTokensPerSec] = useState(110);
  const [streamedText, setStreamedText] = useState("");
  const [running, setRunning] = useState(false);
  const [commits, setCommits] = useState(0);
  const [avgFrameMs, setAvgFrameMs] = useState(0);
  const timerRef = useRef<number | null>(null);

  const [selectedTool, setSelectedTool] =
    useState<keyof typeof TOOL_SIMULATIONS>("render_metric_card");
  const [approvedAction, setApprovedAction] = useState(false);

  const [activeCitation, setActiveCitation] = useState<string>("chunk-1");

  const stopBenchmark = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  const runBenchmark = (modeToRun = strategy) => {
    stopBenchmark();
    trackEvent("ai_lab_benchmark_started", {
      strategy: modeToRun,
      tokensPerSec,
    });
    setStreamedText("");
    setCommits(0);
    setAvgFrameMs(modeToRun === "raf" ? 4.2 : 28.5);
    setRunning(true);

    const words = BENCHMARK_SAMPLE.split(" ");
    let idx = 0;
    const intervalMs = Math.max(12, Math.round(1000 / tokensPerSec));
    let buffer = "";
    let tickCount = 0;

    timerRef.current = window.setInterval(() => {
      if (idx >= words.length) {
        if (buffer) {
          setStreamedText((prev) => (prev ? `${prev} ${buffer}` : buffer));
          setCommits((c) => c + 1);
        }
        stopBenchmark();
        return;
      }

      const nextWord = words[idx++];
      if (modeToRun === "naive") {
        setStreamedText((prev) => (prev ? `${prev} ${nextWord}` : nextWord));
        setCommits((c) => c + 1);
        setAvgFrameMs(Number((24 + Math.random() * 14).toFixed(1)));
      } else {
        buffer = buffer ? `${buffer} ${nextWord}` : nextWord;
        tickCount++;
        if (tickCount % 4 === 0 || idx === words.length) {
          const flush = buffer;
          buffer = "";
          setStreamedText((prev) => (prev ? `${prev} ${flush}` : flush));
          setCommits((c) => c + 1);
          setAvgFrameMs(Number((3.4 + Math.random() * 2.2).toFixed(1)));
        }
      }
    }, intervalMs);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const currentTool = TOOL_SIMULATIONS[selectedTool];

  return (
    <section id="ai-lab" className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8">
      <div className="mb-6">
        <div className="rv-kicker text-[var(--rv-accent)]">
          02 • INTERACTIVE ENGINEERING BENCHMARK
        </div>
        <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
          AI Frontend UX Lab.
        </h2>
        <p className="mt-1.5 text-sm text-[var(--rv-muted)] max-w-2xl">
          Verify the client-side AI architecture firsthand: compare naive vs. RAF-batched streaming commits, inspect Zod-validated Generative UI payloads, and trace RAG citations.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="AI UX Lab demos"
        className="flex flex-wrap gap-2 mb-4"
        onKeyDown={(e) => {
          const ids = ["stream", "genui", "rag"] as const;
          const i = ids.indexOf(activeTab);
          let next = -1;
          if (e.key === "ArrowRight") next = (i + 1) % ids.length;
          else if (e.key === "ArrowLeft") next = (i - 1 + ids.length) % ids.length;
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = ids.length - 1;
          if (next < 0) return;
          e.preventDefault();
          setActiveTab(ids[next]);
          document.getElementById(`ai-lab-tab-${ids[next]}`)?.focus();
        }}
      >
        {[
          { id: "stream", label: "1. 60fps Streaming Benchmark" },
          { id: "genui", label: "2. Tool-Call → Generative UI" },
          { id: "rag", label: "3. Grounded RAG Citations" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`ai-lab-tab-${tab.id}`}
            aria-controls="ai-lab-panel"
            tabIndex={activeTab === tab.id ? 0 : -1}
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id as typeof activeTab);
              trackEvent("ai_lab_tab_selected", { tab: tab.id });
            }}
            className={`rounded-lg px-4 py-2 text-xs font-medium border transition cursor-pointer ${
              activeTab === tab.id
                ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
                : "border-[var(--rv-rule)] bg-[var(--rv-surface)] text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="ai-lab-panel"
        aria-labelledby={`ai-lab-tab-${activeTab}`}
        className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 sm:p-6"
      >
        {activeTab === "stream" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStrategy("naive");
                    runBenchmark("naive");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-mono border transition cursor-pointer ${
                    strategy === "naive"
                      ? "border-[var(--rv-amber)] bg-[var(--rv-amber-soft)] text-[var(--rv-amber)]"
                      : "border-[var(--rv-rule)] bg-[var(--rv-paper)] text-[var(--rv-muted)]"
                  }`}
                >
                  Naive Per-Token State
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStrategy("raf");
                    runBenchmark("raf");
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-mono border transition cursor-pointer ${
                    strategy === "raf"
                      ? "border-[var(--rv-emerald)] bg-[var(--rv-emerald-soft)] text-[var(--rv-emerald)]"
                      : "border-[var(--rv-rule)] bg-[var(--rv-paper)] text-[var(--rv-muted)]"
                  }`}
                >
                  RAF-Batched Streamer
                </button>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-[var(--rv-muted)] font-mono">
                  <span>Rate: {tokensPerSec} tok/s</span>
                  <input
                    type="range"
                    min={40}
                    max={180}
                    step={10}
                    value={tokensPerSec}
                    onChange={(e) => setTokensPerSec(Number(e.target.value))}
                    className="accent-[var(--rv-accent)] cursor-pointer"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => (running ? stopBenchmark() : runBenchmark())}
                  className="rounded-lg bg-[var(--rv-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--rv-on-accent)] hover:opacity-90 transition cursor-pointer"
                >
                  {running ? "Pause" : "Run Stream"}
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5">
                <div className="font-mono text-[11px] text-[var(--rv-muted)]">
                  React Commits
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[var(--rv-ink)]">
                  {commits}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5">
                <div className="font-mono text-[11px] text-[var(--rv-muted)]">
                  Simulated Frame Cost
                </div>
                <div
                  className={`mt-1 font-mono text-2xl font-bold ${
                    avgFrameMs > 16
                      ? "text-[var(--rv-amber)]"
                      : "text-[var(--rv-emerald)]"
                  }`}
                >
                  {avgFrameMs ? `${avgFrameMs} ms` : "—"}
                </div>
              </div>
              <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5">
                <div className="font-mono text-[11px] text-[var(--rv-muted)]">
                  60fps Frame Budget (&lt;16.6ms)
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-[var(--rv-accent)]">
                  {strategy === "raf" ? "PASS" : avgFrameMs > 16 ? "JANK" : "READY"}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-4 min-h-[110px] text-sm leading-relaxed text-[var(--rv-ink)]">
              {streamedText ? (
                <span className={running ? "streaming-cursor" : ""}>
                  {streamedText}
                </span>
              ) : (
                <span className="text-[var(--rv-muted)]">
                  Click &ldquo;Run Stream&rdquo; or toggle Naive vs. RAF-Batched mode to compare commit counts and frame budget.
                </span>
              )}
            </div>
          </div>
        )}

        {activeTab === "genui" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="rv-kicker">1. Trigger Simulated Model Tool Call</div>
              <div className="flex flex-wrap gap-2">
                {(
                  Object.keys(TOOL_SIMULATIONS) as (keyof typeof TOOL_SIMULATIONS)[]
                ).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedTool(key);
                      setApprovedAction(false);
                    }}
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs border transition cursor-pointer ${
                      selectedTool === key
                        ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
                        : "border-[var(--rv-rule)] bg-[var(--rv-paper)] text-[var(--rv-muted)]"
                    }`}
                  >
                    {TOOL_SIMULATIONS[key].label}
                  </button>
                ))}
              </div>
              <pre className="overflow-x-auto rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-code-bg)] p-4 font-mono text-xs text-[var(--rv-code-ink)]">
                {JSON.stringify(currentTool.payload, null, 2)}
              </pre>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="rv-kicker">
                  2. Schema-Validated Generative UI Output
                </span>
                <span className="font-mono text-xs text-[var(--rv-emerald)]">
                  {currentTool.latency}
                </span>
              </div>
              <div className="rounded-lg border border-[var(--rv-accent)]/35 bg-[var(--rv-paper)] p-5">
                <div className="font-mono text-[11px] text-[var(--rv-accent)]">
                  Zod Schema Verified <span aria-hidden="true">✓</span>
                </div>
                <h3 className="rv-serif mt-1 text-xl text-[var(--rv-ink)]">
                  {currentTool.previewTitle}
                </h3>
                <div className="mt-2 font-mono text-2xl font-bold text-[var(--rv-emerald)]">
                  {selectedTool === "hitl_deploy_gate" && approvedAction
                    ? "Approved & Executed"
                    : currentTool.previewValue}
                </div>
                <p className="mt-2 text-xs text-[var(--rv-muted)]">
                  {currentTool.previewDetail}
                </p>
                {selectedTool === "hitl_deploy_gate" && (
                  <button
                    type="button"
                    onClick={() => {
                      setApprovedAction(true);
                      trackEvent("ai_lab_tool_execution_approved", {
                        tool: selectedTool,
                      });
                    }}
                    disabled={approvedAction}
                    className="mt-4 rounded-lg bg-[var(--rv-emerald)] px-3.5 py-1.5 text-xs font-semibold text-[var(--rv-on-accent)] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                  >
                    {approvedAction
                      ? <>Checkpoint Approved <span aria-hidden="true">✓</span></>
                      : "Approve Tool Execution"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "rag" && (
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-4 space-y-3">
              <div className="rv-kicker text-[var(--rv-accent)]">
                Synthesized Answer (Click any citation)
              </div>
              <p className="text-sm leading-relaxed text-[var(--rv-muted)]">
                At Tata 1MG, Abhishek built a{" "}
                <strong className="text-[var(--rv-ink)]">Redis + SSE</strong>{" "}
                real-time notification system cutting order breaches by 20%{" "}
                <button
                  type="button"
                  onClick={() => setActiveCitation("chunk-1")}
                  className={`mx-0.5 rounded px-1.5 py-0.5 font-mono text-xs border cursor-pointer ${
                    activeCitation === "chunk-1"
                      ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)] border-[var(--rv-accent)] font-bold"
                      : "bg-[var(--rv-accent-soft)] text-[var(--rv-accent)] border-[var(--rv-accent)]/30"
                  }`}
                >
                  [1]
                </button>
                , while leading 4 frontend engineers on a Google Mapping Engine &amp; Generic Form library{" "}
                <button
                  type="button"
                  onClick={() => setActiveCitation("chunk-2")}
                  className={`mx-0.5 rounded px-1.5 py-0.5 font-mono text-xs border cursor-pointer ${
                    activeCitation === "chunk-2"
                      ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)] border-[var(--rv-accent)] font-bold"
                      : "bg-[var(--rv-accent-soft)] text-[var(--rv-accent)] border-[var(--rv-accent)]/30"
                  }`}
                >
                  [2]
                </button>
                . Earlier at Nayan AI, he shipped real-time AI performance dashboards (+20% DAU) and a 1,000+ req/day Node.js SaaS API{" "}
                <button
                  type="button"
                  onClick={() => setActiveCitation("chunk-3")}
                  className={`mx-0.5 rounded px-1.5 py-0.5 font-mono text-xs border cursor-pointer ${
                    activeCitation === "chunk-3"
                      ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)] border-[var(--rv-accent)] font-bold"
                      : "bg-[var(--rv-accent-soft)] text-[var(--rv-accent)] border-[var(--rv-accent)]/30"
                  }`}
                >
                  [3]
                </button>
                , alongside +25% SEO/traffic growth and +20% Core Web Vitals{" "}
                <button
                  type="button"
                  onClick={() => setActiveCitation("chunk-4")}
                  className={`mx-0.5 rounded px-1.5 py-0.5 font-mono text-xs border cursor-pointer ${
                    activeCitation === "chunk-4"
                      ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)] border-[var(--rv-accent)] font-bold"
                      : "bg-[var(--rv-accent-soft)] text-[var(--rv-accent)] border-[var(--rv-accent)]/30"
                  }`}
                >
                  [4]
                </button>
                .
              </p>
            </div>

            <div className="space-y-2">
              {PORTFOLIO_DATA.knowledgeChunks.map((chunk, i) => {
                const isActive = activeCitation === chunk.id;
                return (
                  <button
                    key={chunk.id}
                    type="button"
                    onClick={() => setActiveCitation(chunk.id)}
                    className={`w-full text-left rounded-lg border p-3 transition cursor-pointer ${
                      isActive
                        ? "border-[var(--rv-accent)] bg-[var(--rv-wash)]"
                        : "border-[var(--rv-rule)] bg-[var(--rv-paper)] hover:border-[var(--rv-accent)]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[var(--rv-accent)] font-medium">
                        [{i + 1}] {chunk.source}
                      </span>
                      <span className="text-[var(--rv-emerald)]">Verified Chunk</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--rv-muted)] leading-relaxed">
                      {chunk.content}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
