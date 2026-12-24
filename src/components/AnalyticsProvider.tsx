"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  initClarity,
  initPostHog,
  isAnalyticsEnabled,
  trackEvent,
} from "@/lib/analytics";
import { observeSections } from "@/lib/section-observer";

const INTERACTION_TRIGGER_EVENTS = ["pointerdown", "keydown", "scroll"] as const;

export function AnalyticsProvider() {
  const pathname = usePathname();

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
          { timeout: 2000 }
        );
      } else {
        void initPostHog();
      }
    };

    const onWindowLoad = () => schedulePostHog();
    if (document.readyState === "complete") {
      onWindowLoad();
    } else {
      window.addEventListener("load", onWindowLoad, { once: true });
    }

    const onFirstInteraction = () => {
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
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
      for (const eventName of INTERACTION_TRIGGER_EVENTS) {
        window.removeEventListener(eventName, onFirstInteraction);
      }
    };
  }, []);

  useEffect(() => {
    if (!isAnalyticsEnabled()) {
      return;
    }
    return observeSections(document, (section) =>
      trackEvent("section_viewed", { section })
    );
  }, [pathname]);

  return null;
}
