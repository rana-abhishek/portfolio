import { PostHog } from "posthog-node";

export interface AiTraceContext {
  sessionId: string;
  traceId: string;
  distinctId?: string;
}

type AiMessage = {
  role: "system" | "user";
  content: string;
};

interface AiGeneration extends AiTraceContext {
  provider: "gemini" | "openai";
  model: string;
  messages: readonly AiMessage[];
  completion?: string | null;
  latencyMs: number;
  httpStatus?: number;
  inputTokens?: number;
  outputTokens?: number;
  isError?: boolean;
  temperature: number;
  maxTokens: number;
}

interface AiToolSpan extends AiTraceContext {
  tool: { name: string; durationMs: number };
}

let client: PostHog | null | undefined;
let hasWarnedMissingToken = false;
let hasWarnedMissingHost = false;

function getPostHogClient(): PostHog | null {
  if (client !== undefined) return client;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      if (!token && !hasWarnedMissingToken) {
        hasWarnedMissingToken = true;
        console.warn(
          "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
        );
      }

      if (!host && !hasWarnedMissingHost) {
        hasWarnedMissingHost = true;
        console.warn(
          "NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured"
        );
      }
    }

    client = null;
    return client;
  }

  client = new PostHog(token, {
    host,
    privacyMode: false,
    flushAt: 1,
    flushInterval: 0,
    requestTimeout: 2000,
    fetchRetryCount: 0,
  });

  return client;
}

function queueAiEvent(
  event: "$ai_generation" | "$ai_span",
  properties: Record<string, unknown>,
  distinctId?: string
) {
  const posthog = getPostHogClient();
  if (!posthog) return;

  try {
    posthog.captureAi({ event, properties, ...(distinctId ? { distinctId } : {}) });
  } catch {
    // Analytics must never interrupt the completed LLM request.
  }
}

export function captureAiGeneration({
  sessionId,
  traceId,
  distinctId,
  provider,
  model,
  messages,
  completion,
  latencyMs,
  httpStatus,
  inputTokens,
  outputTokens,
  isError = false,
  temperature,
  maxTokens,
}: AiGeneration): void {
  queueAiEvent("$ai_generation", {
    $ai_trace_id: traceId,
    $ai_session_id: sessionId,
    $ai_model: model,
    $ai_provider: provider,
    $ai_input: messages,
    ...(completion ? { $ai_output_choices: [{ role: "assistant", content: completion }] } : {}),
    ...(inputTokens !== undefined ? { $ai_input_tokens: inputTokens } : {}),
    ...(outputTokens !== undefined ? { $ai_output_tokens: outputTokens } : {}),
    $ai_latency: latencyMs / 1000,
    ...(httpStatus !== undefined ? { $ai_http_status: httpStatus } : {}),
    $ai_is_error: isError,
    $ai_temperature: temperature,
    $ai_max_tokens: maxTokens,
  }, distinctId);
}

export function captureAiToolSpan({ sessionId, traceId, distinctId, tool }: AiToolSpan): void {
  queueAiEvent("$ai_span", {
    $ai_trace_id: traceId,
    $ai_session_id: sessionId,
    $ai_span_id: crypto.randomUUID(),
    $ai_parent_id: traceId,
    $ai_span_name: tool.name,
    $ai_latency: tool.durationMs / 1000,
  }, distinctId);
}

export async function flushAiObservability(): Promise<void> {
  await getPostHogClient()?.flush().catch(() => {});
}
