"use client";

import { useEffect } from "react";
import { initClarity, initPostHog, isAnalyticsEnabled } from "@/lib/analytics";

const CLARITY_TRIGGER_EVENTS = ["pointerdown", "keydown", "scroll"] as const;

export function AnalyticsProvider() {
  useEffect(() => {
    if (!isAnalyticsEnabled()) {
      return;
    }

    let idleHandle: number | undefined;
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;

    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(
        () => {
          void initPostHog();
        },
        { timeout: 2000 }
      );
    } else {
      timeoutHandle = setTimeout(() => {
        void initPostHog();
      }, 2000);
    }

    const onFirstInteraction = () => {
      for (const eventName of CLARITY_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
      void initClarity();
    };

    for (const eventName of CLARITY_TRIGGER_EVENTS) {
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
      if (timeoutHandle !== undefined) {
        clearTimeout(timeoutHandle);
      }
      for (const eventName of CLARITY_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
    };
  }, []);

  return null;
}
