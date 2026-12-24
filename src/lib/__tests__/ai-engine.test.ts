import { describe, expect, it } from "vitest";
import { buildLocalAiResponse } from "../ai-engine";

describe("buildLocalAiResponse citations", () => {
  it.each([
    ["role fit", "Check this job description: React lead"],
    ["streaming", "Tell me about his SSE + Redis system at Tata 1MG"],
    ["projects", "What AI dashboards did he ship at Nayan?"],
    ["career", "What does he lead at BlinkRx?"],
    ["skills", "Does he know Terraform?"],
    ["overview", "Who is Abhishek?"],
  ])("returns a source for every number cited in the %s answer", (_, prompt) => {
    const { answer, citations } = buildLocalAiResponse(prompt);
    const cited = new Set([...answer.matchAll(/\[(\d+)\]/g)].map((m) => m[1]));

    expect([...cited].sort()).toEqual(citations.map((c) => c.id).sort());
  });

  it("does not treat unrelated uses of blink as a BlinkRx question", () => {
    const { cards } = buildLocalAiResponse("How does the blinking cursor work while streaming?");
    expect(cards[0].type).toBe("architecture");
  });
});
