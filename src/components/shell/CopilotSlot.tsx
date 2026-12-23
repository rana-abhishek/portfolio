"use client";

import { AiCopilot } from "@/components/AiCopilot";
import { useShell } from "./ShellContext";

export function CopilotSlot() {
  const { copilotRef } = useShell();
  return <AiCopilot ref={copilotRef} />;
}
