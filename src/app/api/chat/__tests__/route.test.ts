import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { POST } from "../route";

interface SseEvent {
  event: string;
  data: unknown;
}

function createJsonRequest(body: unknown) {
  return new NextRequest("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createRawRequest(rawBody: string) {
  return new NextRequest("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: rawBody,
  });
}

function parseSseFrames(raw: string): SseEvent[] {
  return raw
    .split("\n\n")
    .map((frame) => frame.trim())
    .filter(Boolean)
    .map((frame) => {
      let event = "";
      const dataLines: string[] = [];

      for (const line of frame.split("\n")) {
        if (line.startsWith("event:")) {
          event = line.slice("event:".length).trim();
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice("data:".length).trim());
        }
      }

      return {
        event,
        data: JSON.parse(dataLines.join("\n")) as unknown,
      };
    });
}

describe("POST /api/chat", () => {
  let fetchSpy: MockInstance<typeof globalThis.fetch>;

  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Unexpected external fetch in unit test"));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 400 for malformed JSON body", async () => {
    const response = await POST(createRawRequest("{not-valid-json"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Invalid JSON body" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    { label: "missing prompt", body: {} },
    { label: "empty prompt", body: { prompt: "" } },
    { label: "whitespace-only prompt", body: { prompt: "   \n\t  " } },
  ])("returns 400 for $label", async ({ body }) => {
    const response = await POST(createJsonRequest(body));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Prompt is required" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("answers BlinkRx questions with the current role, even when they mention dashboards", async () => {
    const response = await POST(
      createJsonRequest({ prompt: "Which internal dashboards does he run at BlinkRx?" })
    );
    const events = parseSseFrames(await response.text());

    expect(JSON.stringify(events.filter((e) => e.event === "citations"))).toContain("BlinkRx (BH)");
    expect(JSON.stringify(events.filter((e) => e.event === "ui_card"))).toContain("exp-blinkrx");
  });

  it("streams a grounded local-rag SSE response when LLM keys are absent", async () => {
    const response = await POST(
      createJsonRequest({ prompt: "Tell me about Abhishek's SSE and Redis work at Tata 1MG" })
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/event-stream; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-cache, no-transform");
    expect(fetchSpy).not.toHaveBeenCalled();

    const raw = await response.text();
    const events = parseSseFrames(raw);
    const eventNames = events.map((item) => item.event);

    expect(eventNames).toContain("tool_start");
    expect(eventNames).toContain("tool_result");
    expect(eventNames).toContain("token");
    expect(eventNames).toContain("citations");
    expect(eventNames).toContain("ui_card");
    expect(eventNames.at(-1)).toBe("done");

    const firstToolStart = eventNames.indexOf("tool_start");
    const firstToolResult = eventNames.indexOf("tool_result");
    const firstToken = eventNames.indexOf("token");
    const lastToken = eventNames.lastIndexOf("token");
    const firstCitations = eventNames.indexOf("citations");
    const firstCard = eventNames.indexOf("ui_card");
    const doneIndex = eventNames.indexOf("done");

    expect(firstToolStart).toBeLessThan(firstToolResult);
    expect(firstToolResult).toBeLessThan(firstToken);
    expect(lastToken).toBeLessThan(firstCitations);
    expect(firstCitations).toBeLessThan(firstCard);
    expect(firstCard).toBeLessThan(doneIndex);

    const tokenText = events
      .filter((item) => item.event === "token")
      .map((item) => (item.data as { delta: string }).delta)
      .join("");
    expect(tokenText.trim().length).toBeGreaterThan(0);

    const uiCards = events
      .filter((item) => item.event === "ui_card")
      .map((item) => item.data as { type: string });
    expect(uiCards.length).toBeGreaterThan(0);
    expect(uiCards.some((card) => card.type === "architecture")).toBe(true);

    const donePayload = events.at(-1)?.data as { mode: string; suggestions: string[] };
    expect(donePayload.mode).toBe("local-rag");
    expect(Array.isArray(donePayload.suggestions)).toBe(true);
    expect(donePayload.suggestions.length).toBeGreaterThan(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("streams a grounded local-rag SSE response for jd-fit mode", async () => {
    const response = await POST(
      createJsonRequest({
        mode: "jd-fit",
        prompt: "Senior Frontend Engineer with React, Next.js, TypeScript, SSE, and AWS experience.",
      })
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/event-stream; charset=utf-8");
    expect(response.headers.get("Cache-Control")).toBe("no-cache, no-transform");
    expect(fetchSpy).not.toHaveBeenCalled();

    const raw = await response.text();
    const events = parseSseFrames(raw);

    expect(events.some((item) => item.event === "tool_start")).toBe(true);
    expect(events.some((item) => item.event === "tool_result")).toBe(true);

    const tokenText = events
      .filter((item) => item.event === "token")
      .map((item) => (item.data as { delta: string }).delta)
      .join("");
    expect(tokenText.trim().length).toBeGreaterThan(0);

    const roleFitCard = events.find(
      (item) => item.event === "ui_card" && (item.data as { type?: string }).type === "role_fit"
    );
    expect(roleFitCard).toBeDefined();

    const doneEvent = events.at(-1);
    expect(doneEvent?.event).toBe("done");
    const donePayload = doneEvent?.data as { mode: string; suggestions: string[] };
    expect(donePayload.mode).toBe("local-rag");
    expect(Array.isArray(donePayload.suggestions)).toBe(true);
    expect(donePayload.suggestions.length).toBeGreaterThan(0);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
