"use client";

import { useEffect } from "react";
import {
  initClarity,
  initPostHog,
  isAnalyticsEnabled,
  trackEvent,
} from "@/lib/analytics";

const INTERACTION_TRIGGER_EVENTS = ["pointerdown", "keydown", "scroll"] as const;

export function AnalyticsProvider() {
  useEffect(() => {
    if (!isAnalyticsEnabled()) {
      return;
    }

    let idleHandle: number | undefined;
    let posthogScheduled = false;

    const schedulePostHog = () => {
      if (posthogScheduled) {
        return;
      }
      posthogScheduled = true;
      if (typeof window.requestIdleCallback === "function") {
        idleHandle = window.requestIdleCallback(
          () => {
            void initPostHog();
          },
          { timeout: 500 }
        );
      } else {
        void initPostHog();
      }
    };

    schedulePostHog();

    const onFirstInteraction = () => {
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
      void initClarity();
      schedulePostHog();
    };

    const seen = new Set<string>();
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                const id = entry.target.id;
                if (entry.isIntersecting && id && !seen.has(id)) {
                  seen.add(id);
                  observer?.unobserve(entry.target);
                  trackEvent("section_viewed", { section: id });
                }
              }
            },
            { threshold: 0.5 }
          )
        : null;
    document.querySelectorAll("section[id]").forEach((el) => {
      observer?.observe(el);
    });

    for (const eventName of INTERACTION_TRIGGER_EVENTS) {
      window.addEventListener(eventName, onFirstInteraction, {
        once: true,
        passive: true,
      });
    }

    return () => {
      if (
        idleHandle !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      observer?.disconnect();
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
    };
  }, []);

  return null;
}
