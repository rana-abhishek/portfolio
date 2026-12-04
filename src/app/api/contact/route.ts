import { NextRequest } from "next/server";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { flushPostHogLogs, logPostHogInfo } from "@/lib/posthog-logs";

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
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || PORTFOLIO_DATA.identity.email;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Portfolio Contact <onboarding@resend.dev>";
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const submittedAt = new Date().toISOString();

  let delivered = false;

  if (resendApiKey) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          ...(email ? { reply_to: email } : {}),
          subject: `[${topicLabel}] ${name} — Portfolio Inquiry`,
          text: [
            `New portfolio inquiry (${topicLabel})`,
            `Name: ${name}`,
            `Email: ${email || "not provided"}`,
            `Submitted: ${submittedAt}`,
            "",
            message,
          ].join("\n"),
        }),
      });
      if (resendRes.ok) {
        delivered = true;
      } else {
        console.error("[contact] Resend API error:", resendRes.status);
      }
    } catch {
      // Non-fatal: fall back to webhook or mailto link
    }
  }

  if (webhookUrl) {
    try {
      const webhookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email || "not provided",
          topic: topicLabel,
          message,
          submittedAt,
        }),
      });
      if (webhookRes.ok) {
        delivered = true;
      }
    } catch {
      // Non-fatal: still confirm receipt and provide direct mailto fallback
    }
  }

  logPostHogInfo("contact_request_completed", {
    topic,
    delivered,
    resend_configured: Boolean(resendApiKey),
    webhook_configured: Boolean(webhookUrl),
  });
  await flushPostHogLogs();

  const subject = encodeURIComponent(`[${topicLabel}] ${name} — Portfolio Inquiry`);
  const mailBody = encodeURIComponent(
    `Hi Abhishek,\n\n${message}\n\nBest,\n${name}${email ? `\n${email}` : ""}`
  );
  const mailtoUrl = `mailto:${PORTFOLIO_DATA.identity.email}?subject=${subject}&body=${mailBody}`;

  return Response.json({
    ok: true,
    delivered,
    topic: topicLabel,
    mailtoUrl,
    confirmation: delivered
      ? `Thanks, ${name}! Your note has been sent to Abhishek's email.`
      : `Thanks, ${name}! Your note has been prepared for Abhishek.`,
  });
}
