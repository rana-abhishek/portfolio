import type { PostHog } from "posthog-js";

type ClaritySdk = (typeof import("@microsoft/clarity"))["default"];

let posthogClient: PostHog | null = null;
let posthogInitPromise: Promise<void> | null = null;
let clarityClient: ClaritySdk | null = null;
let clarityInitPromise: Promise<void> | null = null;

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
    return Promise.resolve();
  }

  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com";

  posthogInitPromise = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        person_profiles: "identified_only",
        capture_pageview: true,
        capture_pageleave: true,
        capture_exceptions: true,
        disable_surveys: true,
        disable_session_recording: true,
      });
      posthogClient = posthog;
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
  if (typeof window === "undefined") {
    return;
  }

  if (posthogClient) {
    posthogClient.capture(event, properties);
  }

  if (clarityClient) {
    clarityClient.event(event);
    if (properties) {
      for (const [key, value] of Object.entries(properties)) {
        clarityClient.setTag(key, String(value));
      }
    }
    if (event === "contact_submitted" || event === "copilot_prompt_submitted") {
      clarityClient.upgrade(event);
    }
  }
}
