import { NextRequest } from "next/server";
import { PORTFOLIO_DATA } from "@/data/portfolio";

interface ContactBody {
  name?: string;
  email?: string;
  topic?: "project" | "coffee" | "hiring";
  message?: string;
}

const TOPIC_LABELS: Record<NonNullable<ContactBody["topic"]>, string> = {
  project: "Build a Project Together",
  coffee: "Grab a Coffee / Quick Chat",
  hiring: "Senior / Staff Role Inquiry",
};

export async function POST(request: NextRequest) {
  let body: ContactBody = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const topic = body.topic || "project";
  const message = (body.message || "").trim();

  if (!name || !message) {
    return Response.json(
      { error: "Please include your name and a brief message." },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const topicLabel = TOPIC_LABELS[topic] || TOPIC_LABELS.project;
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email || "not provided",
          topic: topicLabel,
          message,
          submittedAt: new Date().toISOString(),
        }),
      });
    } catch {
      // Non-fatal: still confirm receipt and provide direct mailto fallback
    }
  }

  const subject = encodeURIComponent(`[${topicLabel}] ${name} — Portfolio Inquiry`);
  const mailBody = encodeURIComponent(
    `Hi Abhishek,\n\n${message}\n\nBest,\n${name}${email ? `\n${email}` : ""}`
  );
  const mailtoUrl = `mailto:${PORTFOLIO_DATA.identity.email}?subject=${subject}&body=${mailBody}`;

  return Response.json({
    ok: true,
    topic: topicLabel,
    mailtoUrl,
    confirmation: `Thanks, ${name}! Your note has been prepared for Abhishek.`,
  });
}
