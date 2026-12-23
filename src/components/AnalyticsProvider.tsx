"use client";

import { useEffect } from "react";
import { initClarity, initPostHog, isAnalyticsEnabled } from "@/lib/analytics";

const INTERACTION_TRIGGER_EVENTS = ["pointerdown", "keydown", "scroll"] as const;
const POSTHOG_POST_LOAD_DELAY_MS = 1500;

export function AnalyticsProvider() {
  useEffect(() => {
    if (!isAnalyticsEnabled()) {
      return;
    }

    let idleHandle: number | undefined;
    let delayHandle: ReturnType<typeof setTimeout> | undefined;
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
          { timeout: 2000 }
        );
      } else {
        void initPostHog();
      }
    };

    const onWindowLoad = () => {
      delayHandle = setTimeout(schedulePostHog, POSTHOG_POST_LOAD_DELAY_MS);
    };

    if (document.readyState === "complete") {
      onWindowLoad();
    } else {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    const onFirstInteraction = () => {
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
      if (delayHandle !== undefined) {
        clearTimeout(delayHandle);
        delayHandle = undefined;
      }
      void initClarity();
      schedulePostHog();
    };

    for (const eventName of INTERACTION_TRIGGER_EVENTS) {
      window.addEventListener(eventName, onFirstInteraction, {
        once: true,
        passive: true,
      });
    }

    return () => {
      window.removeEventListener("load", onWindowLoad);
      if (
        idleHandle !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (delayHandle !== undefined) {
        clearTimeout(delayHandle);
      }
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
    };
  }, []);

  return null;
}
