import { SeverityNumber } from "@opentelemetry/api-logs";
import { loggerProvider, posthogLogger } from "../../instrumentation";

type LogAttributes = Record<string, boolean | number | string>;

export function logPostHogInfo(body: string, attributes: LogAttributes): void {
  posthogLogger.emit({
    body,
    severityNumber: SeverityNumber.INFO,
    attributes,
  });
}

export async function flushPostHogLogs(): Promise<void> {
  await loggerProvider.forceFlush().catch(() => {});
}
