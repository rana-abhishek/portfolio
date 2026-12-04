"use client";

import { useEffect } from "react";
import { initClarity, initPostHog } from "@/lib/analytics";

export function AnalyticsProvider() {
  useEffect(() => {
    initPostHog();
    initClarity();
  }, []);

  return null;
}
