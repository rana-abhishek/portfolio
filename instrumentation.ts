import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
const isConfigured = Boolean(token && host);

if (!isConfigured && process.env.NODE_ENV !== "production") {
  if (!token) {
    console.warn(
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
    );
  }

  if (!host) {
    console.warn(
      "NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured"
    );
  }
}

const exporter =
  token && host
    ? new OTLPLogExporter({
        url: `${host.replace(/\/$/, "")}/i/v1/logs`,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        timeoutMillis: 2000,
      })
    : null;

const processors = exporter ? [new BatchLogRecordProcessor(exporter)] : [];

export const loggerProvider = new LoggerProvider({
  resource: resourceFromAttributes({ "service.name": "portfolio" }),
  processors,
});

export const posthogLogger = loggerProvider.getLogger("portfolio-posthog");

let shutdownRegistered = false;

export function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || shutdownRegistered) return;

  shutdownRegistered = true;
  const shutdownLogger = () => {
    void loggerProvider.shutdown().catch(() => {});
  };

  process.once("SIGINT", shutdownLogger);
  process.once("SIGTERM", shutdownLogger);
}
