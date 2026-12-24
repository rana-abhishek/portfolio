"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import Link from "next/link";
import type { GenerativeCard } from "@/lib/ai-engine";
import { MarkdownText } from "@/components/MarkdownText";
import { GenerativeCards } from "@/components/GenerativeCards";
import { trackEvent } from "@/lib/analytics";

interface ToolTrace {
  name: string;
  status: "running" | "completed";
  durationMs?: number;
  summary?: string;
}

interface CitationItem {
  id: string;
  source: string;
  snippet: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  tools?: ToolTrace[];
  citations?: CitationItem[];
  cards?: GenerativeCard[];
  metrics?: {
    ttftMs?: number;
    totalMs?: number;
    mode?: string;
  };
}

export interface AiCopilotHandle {
  submitPrompt: (prompt: string) => void;
}

const STARTER_PROMPTS = [
  "Summarize Abhishek's 8+ years career trajectory",
  "What does he lead at BlinkRx?",
  "Tell me about his SSE + Redis system at Tata 1MG",
  "What AI dashboards & APIs did he ship at Nayan?",
  "Show his React, Node.js, SEO & AWS/GCP stack",
];

const SAMPLE_JD = `We are hiring a Senior AI Frontend Engineer (5+ years) to lead React/Next.js squads, build real-time SSE/streaming AI dashboards, optimize SEO & Core Web Vitals, and ship reusable UI libraries with Node.js and AWS CI/CD.`;

export function AiCopilot({ ref }: { ref?: React.Ref<AiCopilotHandle> }) {
  const [mode, setMode] = useState<"chat" | "jd-fit">("chat");
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>(STARTER_PROMPTS);
  const [expandedCitation, setExpandedCitation] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "I am **Abhishek's AI Portfolio Copilot**, grounded directly in his resume (**Senior Software Engineer @ BlinkRx (BH)**, **Ex-Tata 1MG**, **Ex-Nayan Technologies AI**, **True Web Solutions**) and served over `/api/chat` via SSE.\n\nAsk about his **Redis + SSE 1-hour delivery alerting**, **real-time AI dashboards (+20% DAU)**, **+25% SEO revamp**, or switch to **JD Role-Fit Analyzer**.",
      metrics: { mode: "local-rag" },
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function sendPrompt(promptText: string, overrideMode?: "chat" | "jd-fit") {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    const activeMode = overrideMode || mode;
    trackEvent("copilot_prompt_submitted", { mode: activeMode });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `assistant-${Date.now() + 1}`;
    const startTime = performance.now();
    let ttftMs: number | undefined;

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: assistantId,
        role: "assistant",
        content: "",
        streaming: true,
        tools: [],
        cards: [],
        citations: [],
      },
    ]);
    setInput("");
    setIsStreaming(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, mode: activeMode }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const rawEvent of events) {
          const lines = rawEvent.split("\n");
          const eventLine = lines.find((l) => l.startsWith("event:"));
          const dataLine = lines.find((l) => l.startsWith("data:"));
          if (!eventLine || !dataLine) continue;

          const eventName = eventLine.replace("event:", "").trim();
          const data = JSON.parse(dataLine.replace("data:", "").trim());

          if (eventName === "tool_start") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      tools: [
                        ...(m.tools || []),
                        { name: data.name, status: "running" },
                      ],
                    }
                  : m
              )
            );
          } else if (eventName === "tool_result") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      tools: (m.tools || []).map((t) =>
                        t.name === data.name ? { ...data, status: "completed" } : t
                      ),
                    }
                  : m
              )
            );
          } else if (eventName === "token") {
            if (ttftMs === undefined) {
              ttftMs = Math.round(performance.now() - startTime);
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      content: m.content + data.delta,
                      metrics: { ...m.metrics, ttftMs },
                    }
                  : m
              )
            );
          } else if (eventName === "citations") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, citations: data.items } : m
              )
            );
          } else if (eventName === "ui_card") {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, cards: [...(m.cards || []), data] }
                  : m
              )
            );
          } else if (eventName === "done") {
            const totalMs = Math.round(performance.now() - startTime);
            if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
              setSuggestions(data.suggestions);
            }
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      streaming: false,
                      metrics: { ttftMs, totalMs, mode: data.mode },
                    }
                  : m
              )
            );
            trackEvent("copilot_response_completed", {
              mode: activeMode,
              engine: String(data.mode || "unknown"),
              totalMs,
              ...(ttftMs !== undefined ? { ttftMs } : {}),
            });
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  streaming: false,
                  content:
                    m.content ||
                    "Stream interrupted. Try sending your prompt again.",
                }
              : m
          )
        );
      }
    } finally {
      setIsStreaming(false);
    }
  }

  useImperativeHandle(ref, () => ({
    submitPrompt: (prompt: string) => {
      setMode("chat");
      void sendPrompt(prompt, "chat");
    },
  }));

  return (
    <section id="copilot" className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="rv-kicker text-[var(--rv-accent)]">
            04 • LIVE SSE STREAMING &amp; GENERATIVE UI
          </div>
          <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
            Ask the AI Portfolio Copilot.
          </h2>
          <p className="mt-1.5 text-sm text-[var(--rv-muted)] max-w-2xl">
            Real Next.js Route Handler streaming tool traces, inline RAG citations,
            and interactive React cards—or paste a Job Description to score role alignment.{" "}
            <Link href="/lab" className="text-[var(--rv-accent)] underline underline-offset-4">
              Open the AI UX lab →
            </Link>
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-1 self-start">
          <button
            type="button"
            aria-pressed={mode === "chat"}
            onClick={() => setMode("chat")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              mode === "chat"
                ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)]"
                : "text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
            }`}
          >
            Q&amp;A + Architecture
          </button>
          <button
            type="button"
            aria-pressed={mode === "jd-fit"}
            onClick={() => setMode("jd-fit")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              mode === "jd-fit"
                ? "bg-[var(--rv-emerald)] text-[var(--rv-on-accent)]"
                : "text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
            }`}
          >
            JD Role-Fit Analyzer
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rv-rule)] bg-[var(--rv-surface-alt)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-mono text-[var(--rv-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--rv-emerald)] animate-pulse" />
            <span className="text-[var(--rv-accent)] font-medium">POST /api/chat</span>
            <span aria-hidden="true">•</span>
            <span>text/event-stream</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--rv-muted)]">
            <span>Tool Calling: ON</span>
            <span className="text-[var(--rv-emerald)]">Generative UI: ACTIVE</span>
          </div>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-busy={isStreaming}
          aria-label="Conversation with AI copilot"
          data-clarity-mask="true"
          className="ph-no-capture h-[430px] overflow-y-auto p-4 sm:p-6 space-y-5"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[94%] sm:max-w-[88%] rounded-xl px-4 py-3.5 ${
                  msg.role === "user"
                    ? "border border-[var(--rv-accent)]/35 bg-[var(--rv-wash)] text-[var(--rv-ink)]"
                    : "border border-[var(--rv-rule)] bg-[var(--rv-paper)] text-[var(--rv-ink)] w-full"
                }`}
              >
                {msg.role === "assistant" && msg.tools && msg.tools.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {msg.tools.map((tool) => (
                      <div
                        key={tool.name}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2.5 py-1 font-mono text-[11px]"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            tool.status === "running"
                              ? "bg-[var(--rv-amber)] animate-ping"
                              : "bg-[var(--rv-emerald)]"
                          }`}
                        />
                        <span className="text-[var(--rv-accent)]">{tool.name}()</span>
                        {tool.durationMs && (
                          <span className="text-[var(--rv-muted)]">
                            {tool.durationMs}ms
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <MarkdownText
                  content={msg.content || (msg.streaming ? "Thinking..." : "")}
                  streaming={msg.streaming}
                />

                {msg.cards && msg.cards.length > 0 && (
                  <GenerativeCards
                    cards={msg.cards}
                    onAskFollowUp={(p) => sendPrompt(p, "chat")}
                  />
                )}

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-4 border-t border-[var(--rv-rule)] pt-3">
                    <div className="rv-kicker mb-2">
                      Grounded Sources (click to inspect chunk)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {msg.citations.map((cit) => {
                        const key = `${msg.id}-${cit.id}`;
                        const isOpen = expandedCitation === key;
                        return (
                          <div key={cit.id} className="w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCitation(isOpen ? null : key)
                              }
                              className="inline-flex items-center gap-1.5 rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2.5 py-1 text-xs text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition cursor-pointer"
                            >
                              <span className="font-mono text-[var(--rv-accent)]">
                                [{cit.id}]
                              </span>
                              <span>{cit.source}</span>
                            </button>
                            {isOpen && (
                              <div className="mt-2 rounded border border-[var(--rv-accent)]/35 bg-[var(--rv-surface)] p-2.5 text-xs text-[var(--rv-muted)]">
                                {cit.snippet}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {msg.role === "assistant" && msg.metrics && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[10px] text-[var(--rv-muted)]">
                    {msg.metrics.ttftMs !== undefined && (
                      <span>TTFT: {msg.metrics.ttftMs}ms</span>
                    )}
                    {msg.metrics.totalMs !== undefined && (
                      <span>Total: {msg.metrics.totalMs}ms</span>
                    )}
                    {msg.metrics.mode && (
                      <span>Engine: {msg.metrics.mode}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--rv-rule)] bg-[var(--rv-surface-alt)] p-4 space-y-3">
          {mode === "jd-fit" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--rv-muted)]">
              <span>
                Paste a job description below to compute requirement overlap and relevant case studies.
              </span>
              <button
                type="button"
                onClick={() => setInput(SAMPLE_JD)}
                className="font-mono text-[var(--rv-accent)] underline cursor-pointer"
              >
                Load sample Senior AI FE JD
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 5).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => sendPrompt(s, "chat")}
                  className="rounded-full border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-3 py-1 text-xs text-[var(--rv-ink)] hover:border-[var(--rv-accent)] hover:text-[var(--rv-accent)] transition disabled:opacity-50 cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            data-clarity-mask="true"
            className="flex gap-2"
          >
            <label htmlFor="copilot-prompt" className="sr-only">
              {mode === "jd-fit"
                ? "Paste job description or required skills"
                : "Ask the AI Portfolio Copilot"}
            </label>
            <input
              id="copilot-prompt"
              name="prompt"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === "jd-fit"
                  ? "Paste job description or required skills..."
                  : "Ask about streaming performance, Generative UI, Next.js SEO, or 8+ years of experience..."
              }
              className="flex-1 rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-4 py-2.5 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={() => {
                  abortRef.current?.abort();
                  setIsStreaming(false);
                }}
                className="rounded-lg border border-[var(--rv-amber)]/40 bg-[var(--rv-amber-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--rv-amber)] cursor-pointer"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-lg bg-[var(--rv-accent)] px-5 py-2.5 text-xs font-semibold text-[var(--rv-on-accent)] hover:opacity-90 transition disabled:opacity-40 cursor-pointer"
              >
                {mode === "jd-fit" ? "Analyze Fit" : "Stream"}
              </button>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
