import { NextRequest } from "next/server";
import { buildLocalAiResponse, type AiStreamPayload } from "@/lib/ai-engine";
import { PORTFOLIO_DATA } from "@/data/portfolio";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tryLiveOpenAiText(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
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

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 450,
        messages: [
          {
            role: "system",
            content:
              "You are Abhishek Rana's interactive portfolio AI Copilot. Answer concisely, accurately, and strictly grounded in the provided JSON portfolio context. Highlight concrete frontend & AI UX engineering depth.",
          },
          {
            role: "user",
            content: `Portfolio Context:\n${context}\n\nVisitor Question:\n${prompt}`,
          },
        ],
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  let body: { prompt?: string; mode?: string } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const prompt = (body.prompt || "").trim();
  if (!prompt) {
    return Response.json({ error: "Prompt is required" }, { status: 400 });
  }

  // Generate grounded cards/tools/citations locally, and upgrade narrative if OPENAI_API_KEY is set
  const payload: AiStreamPayload = buildLocalAiResponse(prompt, body.mode);
  const liveAnswer = await tryLiveOpenAiText(prompt);
  if (liveAnswer) {
    payload.answer = liveAnswer;
    payload.mode = "openai";
  }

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
