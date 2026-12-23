import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { POST } from "../route";

function createJsonRequest(body: unknown) {
  return new NextRequest("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createRawRequest(rawBody: string) {
  return new NextRequest("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: rawBody,
  });
}

describe("POST /api/contact", () => {
  let fetchSpy: MockInstance<typeof globalThis.fetch>;

  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
    fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Unexpected external fetch in unit test"));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 400 for malformed JSON body", async () => {
    const response = await POST(createRawRequest("{bad-json"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Invalid request payload." });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    { label: "missing name", body: { message: "Hello there" } },
    { label: "whitespace-only name", body: { name: "   ", message: "Hello there" } },
    { label: "missing message", body: { name: "Alex" } },
    { label: "whitespace-only message", body: { name: "Alex", message: "  \n\t " } },
  ])("returns 400 for $label", async ({ body }) => {
    const response = await POST(createJsonRequest(body));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Please include your name and a brief message.",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each(["not-an-email", "missing@domain", "@example.com", "foo bar@example.com"])(
    "returns 400 for invalid email %s",
    async (email) => {
      const response = await POST(
        createJsonRequest({
          name: "Alex",
          email,
          message: "Would love to collaborate.",
        })
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        error: "Please enter a valid email address.",
      });
      expect(fetchSpy).not.toHaveBeenCalled();
    }
  );

  it("returns a mailto fallback for the default project topic without external fetch", async () => {
    const name = "Alex Rivera";
    const email = "alex@example.com";
    const message = "Let's build an AI frontend together.";

    const response = await POST(createJsonRequest({ name, email, message }));

    expect(response.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();

    const data = (await response.json()) as {
      ok: boolean;
      delivered: boolean;
      topic: string;
      mailtoUrl: string;
      confirmation: string;
    };

    const expectedTopic = "Build a Project Together";
    expect(data).toMatchObject({
      ok: true,
      delivered: false,
      topic: expectedTopic,
      confirmation: `Thanks, ${name}! Your note has been prepared for Abhishek.`,
    });

    const parsedMailto = new URL(data.mailtoUrl);
    expect(parsedMailto.protocol).toBe("mailto:");
    expect(parsedMailto.pathname).toBe(PORTFOLIO_DATA.identity.email);
    expect(parsedMailto.searchParams.get("subject")).toBe(
      `[${expectedTopic}] ${name} — Portfolio Inquiry`
    );
    expect(parsedMailto.searchParams.get("body")).toContain(name);
    expect(parsedMailto.searchParams.get("body")).toContain(message);
    expect(parsedMailto.searchParams.get("body")).toContain(email);
  });

  it.each([
    {
      topic: "coffee" as const,
      expectedLabel: "Grab a Coffee / Quick Chat",
      name: "Sam Patel",
      message: "Quick coffee chat next week?",
    },
    {
      topic: "hiring" as const,
      expectedLabel: "Senior / Staff Role Inquiry",
      name: "Jordan Lee",
      message: "We are hiring a Staff Frontend Engineer.",
    },
    {
      topic: "unknown-topic",
      expectedLabel: "Build a Project Together",
      name: "Taylor Kim",
      message: "Checking unknown topic fallback.",
    },
  ])(
    "returns a mailto fallback for explicit %s topic without email",
    async ({ topic, expectedLabel, name, message }) => {
      const response = await POST(createJsonRequest({ name, topic, message }));

      expect(response.status).toBe(200);
      expect(fetchSpy).not.toHaveBeenCalled();

      const data = (await response.json()) as {
        ok: boolean;
        delivered: boolean;
        topic: string;
        mailtoUrl: string;
        confirmation: string;
      };

      expect(data).toMatchObject({
        ok: true,
        delivered: false,
        topic: expectedLabel,
        confirmation: `Thanks, ${name}! Your note has been prepared for Abhishek.`,
      });

      const parsedMailto = new URL(data.mailtoUrl);
      expect(parsedMailto.protocol).toBe("mailto:");
      expect(parsedMailto.pathname).toBe(PORTFOLIO_DATA.identity.email);
      expect(parsedMailto.searchParams.get("subject")).toBe(
        `[${expectedLabel}] ${name} — Portfolio Inquiry`
      );
      expect(parsedMailto.searchParams.get("body")).toContain(name);
      expect(parsedMailto.searchParams.get("body")).toContain(message);
    }
  );
});
