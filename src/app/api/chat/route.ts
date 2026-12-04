import { NextRequest } from "next/server";
import { buildLocalAiResponse, type AiStreamPayload } from "@/lib/ai-engine";
import {
  captureAiGeneration,
  captureAiToolSpan,
  flushAiObservability,
  type AiTraceContext,
} from "@/lib/posthog-ai";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { flushPostHogLogs, logPostHogInfo } from "@/lib/posthog-logs";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPortfolioPromptContext(prompt: string, mode?: string) {
  const context = JSON.stringify({
    identity: PORTFOLIO_DATA.identity,
    experience: PORTFOLIO_DATA.experience,
    projects: PORTFOLIO_DATA.projects.map((p) => ({
      title: p.title,
      category: p.category,
      tagline: p.tagline,
      impact: p.impact,
      stack: p.stack,
    })),
    skills: PORTFOLIO_DATA.skillGroups,
  });

  const modeInstruction =
    mode === "jd-fit"
      ? "The visitor pasted a job description or role query. Evaluate Abhishek's fit concisely, citing concrete matching projects, metrics, and any gaps honestly."
      : "Answer concisely, accurately, and strictly grounded in the provided JSON portfolio context. Highlight concrete frontend & AI UX engineering depth.";

  const systemPrompt = `You are Abhishek Rana's interactive portfolio AI Copilot. ${modeInstruction}`;
  const userMessage = `Portfolio Context:\n${context}\n\nVisitor Question:\n${prompt}`;
  return { systemPrompt, userMessage };
}

async function tryLiveGeminiText(
  prompt: string,
  mode: string | undefined,
  trace: AiTraceContext
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const { systemPrompt, userMessage } = buildPortfolioPromptContext(prompt, mode);
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ] as const;
  const startedAt = Date.now();

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userMessage }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!res.ok) {
      captureAiGeneration({
        ...trace,
        provider: "gemini",
        model,
        messages,
        latencyMs: Date.now() - startedAt,
        httpStatus: res.status,
        isError: true,
        temperature: 0.4,
        maxTokens: 500,
      });
      console.error("[chat] Gemini API error:", res.status);
      return null;
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    };
    const parts = data.candidates?.[0]?.content?.parts;
    const text = parts?.map((part) => part.text ?? "").join("").trim() || null;

    captureAiGeneration({
      ...trace,
      provider: "gemini",
      model,
      messages,
      completion: text,
      latencyMs: Date.now() - startedAt,
      httpStatus: res.status,
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount,
      temperature: 0.4,
      maxTokens: 500,
    });

    return text;
  } catch {
    captureAiGeneration({
      ...trace,
      provider: "gemini",
      model,
      messages,
      latencyMs: Date.now() - startedAt,
      isError: true,
      temperature: 0.4,
      maxTokens: 500,
    });
    return null;
  }
}

async function tryLiveOpenAiText(
  prompt: string,
  mode: string | undefined,
  trace: AiTraceContext
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const { systemPrompt, userMessage } = buildPortfolioPromptContext(prompt, mode);
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage },
  ] as const;
  const startedAt = Date.now();

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 450,
        messages,
      }),
    });

    if (!res.ok) {
      captureAiGeneration({
        ...trace,
        provider: "openai",
        model,
        messages,
        latencyMs: Date.now() - startedAt,
        httpStatus: res.status,
        isError: true,
        temperature: 0.4,
        maxTokens: 450,
      });
      console.error("[chat] OpenAI API error:", res.status);
      return null;
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const text = data.choices?.[0]?.message?.content ?? null;

    captureAiGeneration({
      ...trace,
      provider: "openai",
      model,
      messages,
      completion: text,
      latencyMs: Date.now() - startedAt,
      httpStatus: res.status,
      inputTokens: data.usage?.prompt_tokens,
      outputTokens: data.usage?.completion_tokens,
      temperature: 0.4,
      maxTokens: 450,
    });

    return text;
  } catch {
    captureAiGeneration({
      ...trace,
      provider: "openai",
      model,
      messages,
      latencyMs: Date.now() - startedAt,
      isError: true,
      temperature: 0.4,
      maxTokens: 450,
    });
    return null;
  }
}

const AI_SESSION_ID_PATTERN = /^[A-Za-z0-9_~.@()!'|:-]{1,128}$/;
const POSTHOG_DISTINCT_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

function getAiSessionId(value: unknown): string {
  if (typeof value === "string" && AI_SESSION_ID_PATTERN.test(value)) {
    return value;
  }

  return crypto.randomUUID();
}

function getAnonymousDistinctId(value: unknown): string | undefined {
  return typeof value === "string" && POSTHOG_DISTINCT_ID_PATTERN.test(value)
    ? value
    : undefined;
}

export async function POST(request: NextRequest) {
  let body: { prompt?: string; mode?: string; sessionId?: string; distinctId?: string } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = (body.prompt || "").trim();
  if (!prompt) {
    return Response.json({ error: "Prompt is required" }, { status: 400 });
  }

  const trace: AiTraceContext = {
    sessionId: getAiSessionId(body.sessionId),
    traceId: crypto.randomUUID(),
    distinctId: getAnonymousDistinctId(body.distinctId),
  };

  // Generate grounded cards/tools/citations locally, and upgrade narrative if GEMINI_API_KEY or OPENAI_API_KEY is set
  const payload: AiStreamPayload = buildLocalAiResponse(prompt, body.mode);
  const liveGemini = await tryLiveGeminiText(prompt, body.mode, trace);
  if (liveGemini) {
    payload.answer = liveGemini;
    payload.mode = "gemini";
  } else {
    const liveOpenAi = await tryLiveOpenAiText(prompt, body.mode, trace);
    if (liveOpenAi) {
      payload.answer = liveOpenAi;
      payload.mode = "openai";
    }
  }

  if (payload.mode !== "local-rag") {
    for (const tool of payload.toolsUsed) {
      captureAiToolSpan({ ...trace, tool });
    }
  }

  logPostHogInfo("chat_response_prepared", {
    response_mode: payload.mode,
    tool_count: payload.toolsUsed.length,
    citation_count: payload.citations.length,
    card_count: payload.cards.length,
  });

  await Promise.all([flushAiObservability(), flushPostHogLogs()]);

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      try {
        // 1. Emit tool execution trace events
        for (const tool of payload.toolsUsed) {
          send("tool_start", { name: tool.name });
          await sleep(110);
          send("tool_result", tool);
        }

        // 2. Stream answer tokens progressively
        const words = payload.answer.split(/(\s+)/);
        let buffer = "";
        for (let i = 0; i < words.length; i++) {
          buffer += words[i];
          if (i % 2 === 1 || i === words.length - 1) {
            send("token", { delta: buffer });
            buffer = "";
            await sleep(22);
          }
        }

        // 3. Emit citations, Generative UI cards, and follow-up suggestions
        if (payload.citations.length > 0) {
          send("citations", { items: payload.citations });
        }

        for (const card of payload.cards) {
          await sleep(60);
          send("ui_card", card);
        }

        send("done", {
          mode: payload.mode,
          suggestions: payload.suggestions,
        });
      } catch (err) {
        send("error", {
          message: err instanceof Error ? err.message : "Stream interrupted",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
