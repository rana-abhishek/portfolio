import type { PostHog } from "posthog-js";

type ClaritySdk = (typeof import("@microsoft/clarity"))["default"];

type QueuedEvent = {
  event: string;
  properties?: Record<string, string | number | boolean>;
};

const MAX_QUEUED_EVENTS = 50;
const CLARITY_UPGRADE_EVENTS = new Set([
  "contact_submitted",
  "copilot_prompt_submitted",
]);

let posthogClient: PostHog | null = null;
let posthogInitPromise: Promise<void> | null = null;
let clarityClient: ClaritySdk | null = null;
let clarityInitPromise: Promise<void> | null = null;
const posthogQueue: QueuedEvent[] = [];
const clarityQueue: QueuedEvent[] = [];

function enqueueEvent(queue: QueuedEvent[], entry: QueuedEvent): void {
  if (queue.length >= MAX_QUEUED_EVENTS) {
    queue.shift();
  }
  queue.push(entry);
}

function sendClarityEvent(
  client: ClaritySdk,
  event: string,
  properties?: Record<string, string | number | boolean>
): void {
  client.event(event);
  if (properties) {
    for (const [key, value] of Object.entries(properties)) {
      client.setTag(key, String(value));
    }
  }
  if (CLARITY_UPGRADE_EVENTS.has(event)) {
    client.upgrade(event);
  }
}

export function isAnalyticsEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true") {
    return true;
  }

  const vercelEnv = process.env.NEXT_PUBLIC_VERCEL_ENV;
  if (vercelEnv) {
    return vercelEnv === "production";
  }

  return process.env.NODE_ENV === "production";
}

export function initPostHog(): Promise<void> {
  if (posthogClient || typeof window === "undefined" || !isAnalyticsEnabled()) {
    return Promise.resolve();
  }

  if (posthogInitPromise) {
    return posthogInitPromise;
  }

  const key =
    process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!key) {
    posthogQueue.length = 0;
    return Promise.resolve();
  }

  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "/ingest";

  posthogInitPromise = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        ui_host: "https://us.posthog.com",
        person_profiles: "identified_only",
        capture_pageview: true,
        capture_pageleave: true,
        capture_exceptions: true,
        disable_surveys: true,
        disable_session_recording: true,
      });
      posthogClient = posthog;
      while (posthogQueue.length > 0) {
        const queued = posthogQueue.shift();
        if (queued) {
          posthog.capture(queued.event, queued.properties);
        }
      }
    })
    .catch(() => {
      posthogInitPromise = null;
    });

  return posthogInitPromise;
}

export function initClarity(): Promise<void> {
  if (clarityClient || typeof window === "undefined" || !isAnalyticsEnabled()) {
    return Promise.resolve();
  }

  if (clarityInitPromise) {
    return clarityInitPromise;
  }

  const clarityId =
    process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "znqi2mqctw";

  clarityInitPromise = import("@microsoft/clarity")
    .then(({ default: Clarity }) => {
      Clarity.init(clarityId);
      clarityClient = Clarity;
      while (clarityQueue.length > 0) {
        const queued = clarityQueue.shift();
        if (queued) {
          sendClarityEvent(Clarity, queued.event, queued.properties);
        }
      }
    })
    .catch(() => {
      clarityInitPromise = null;
    });

  return clarityInitPromise;
}

export function captureException(error: Error & { digest?: string }): void {
  if (typeof window === "undefined" || !posthogClient) {
    return;
  }

  posthogClient.captureException(error);
}

export function trackEvent(
  event: string,
  properties?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined" || !isAnalyticsEnabled()) {
    return;
  }

  if (posthogClient) {
    posthogClient.capture(event, properties);
  } else {
    enqueueEvent(posthogQueue, { event, properties });
  }

  if (clarityClient) {
    sendClarityEvent(clarityClient, event, properties);
  } else {
    enqueueEvent(clarityQueue, { event, properties });
    if (CLARITY_UPGRADE_EVENTS.has(event)) {
      void initClarity();
    }
  }
}

export type OutboundProfileChannel =
  | "github"
  | "linkedin"
  | "x"
  | "devto"
  | "hashnode"
  | "medium"
  | "npm"
  | "website";

export function trackCaseStudyViewed(slug: string, category: string): void {
  trackEvent("case_study_viewed", { slug, category });
}

export function trackWritingArticleRead(
  slug: string,
  readingTimeMinutes: number
): void {
  trackEvent("writing_article_read", {
    slug,
    reading_time_minutes: readingTimeMinutes,
  });
}

export function trackOutboundProfileClicked(
  channel: OutboundProfileChannel,
  placement: string
): void {
  trackEvent("outbound_profile_clicked", { channel, placement });
}

export function trackResumeViewed(source: "route" | "print"): void {
  trackEvent("resume_viewed", { source });
}
