import posthog from "posthog-js";

let posthogReady = false;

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

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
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
  });
  posthogReady = true;
}

export function trackEvent(
  event: string,
  properties?: Record<string, string | number | boolean>
): void {
  if (!posthogReady || typeof window === "undefined") {
    return;
  }

  posthog.capture(event, properties);
}
