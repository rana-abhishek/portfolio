import Clarity from "@microsoft/clarity";
import posthog from "posthog-js";

let posthogReady = false;
let clarityReady = false;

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

export function initPostHog(): void {
  if (posthogReady || typeof window === "undefined" || !isAnalyticsEnabled()) {
    return;
  }

  const key =
    process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!key) {
    return;
  }

  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com";

  posthog.init(key, {
    api_host: host,
    person_profiles: "identified_only",
    capture_pageview: true,
    capture_pageleave: true,
    capture_exceptions: true,
  });
  posthogReady = true;
}

export function initClarity(): void {
  if (clarityReady || typeof window === "undefined" || !isAnalyticsEnabled()) {
    return;
  }

  const clarityId =
    process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "znqi2mqctw";

  Clarity.init(clarityId);
  clarityReady = true;
}

export function captureException(error: Error & { digest?: string }): void {
  if (typeof window === "undefined" || !posthogReady) {
    return;
  }

  posthog.captureException(error);
}

export function trackEvent(
  event: string,
  properties?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") {
    return;
  }

  if (posthogReady) {
    posthog.capture(event, properties);
  }

  if (clarityReady) {
    Clarity.event(event);
    if (properties) {
      for (const [key, value] of Object.entries(properties)) {
        Clarity.setTag(key, String(value));
      }
    }
    if (event === "contact_submitted" || event === "copilot_prompt_submitted") {
      Clarity.upgrade(event);
    }
  }
}
