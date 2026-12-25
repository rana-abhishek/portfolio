export type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string; caption?: string }
  | { type: "callout"; title?: string; text: string }
  | { type: "link"; text: string; href: string };

export interface Article {
  slug: string;
  title: string;
  description: string;
  publishedAt: string; // ISO date (YYYY-MM-DD)
  updatedAt: string; // ISO date (YYYY-MM-DD)
  readingTimeMinutes: number;
  tags: string[];
  relatedProjectId?: string;
  blocks: ArticleBlock[];
}

export const ARTICLES: Article[] = [
  {
    slug: "60fps-llm-streaming-react-ring-buffers-raf",
    title: "Locked 60fps LLM Streaming in React: Ring Buffers & requestAnimationFrame Coalescing",
    description:
      "Why per-token setState hurts while an LLM streams, and how buffering SSE chunks and flushing them once per frame keeps React commits predictable. Grounded in this portfolio's AI UX Lab and Copilot code.",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-25",
    readingTimeMinutes: 6,
    tags: ["React", "Streaming", "SSE", "Performance"],
    relatedProjectId: "tata-1mg-sse-notifications",
    blocks: [
      {
        type: "callout",
        title: "Editor's note (December 2026)",
        text: "The copilot and AI UX lab described here were retired from this site. The code is preserved at https://github.com/rana-abhishek/portfolio/tree/2ba7356cb201bd0fb4431b42120e932aaa53f241.",
      },
      {
        type: "paragraph",
        text: "LLM responses arrive as a burst of small chunks. If every chunk calls setState, React reconciles the whole message tree once per chunk, and at high token rates that work competes with scrolling and input. The fix is to decouple network ingestion from rendering: write chunks into a mutable buffer as they arrive, and commit to React at most once per frame.",
      },
      { type: "heading", text: "What this site actually ships" },
      {
        type: "paragraph",
        text: "Being precise matters here, so this is what the code in this repository does today:",
      },
      {
        type: "list",
        items: [
          "The live Copilot (src/components/AiCopilot.tsx) reads the SSE response with a ReadableStream reader, splits on blank lines, and calls setMessages for each token event. That is the naive baseline: one state update per event.",
          "The route handler (src/app/api/chat/route.ts) already coalesces on the server: it streams the answer one word (plus its trailing space) per token event, 22ms apart.",
          "The AI UX Lab (src/components/AiUxLab.tsx) is a controlled comparison. In 'naive' mode every word is committed immediately. In 'raf' mode words accumulate in a mutable string and are committed every fourth tick.",
        ],
      },
      {
        type: "callout",
        title: "Honest caveat",
        text: "The Lab's batching is driven by setInterval, not requestAnimationFrame, and its frame-time readout is a simulated display value, not a measurement from the Performance API. Treat the Lab as an illustration of commit counts, not as a benchmark. The article below shows the rAF version of the pattern so you can measure it in your own app.",
      },
      { type: "heading", text: "The buffer" },
      {
        type: "paragraph",
        text: "A ring buffer is a fixed-size queue that overwrites or wraps instead of growing. For token streaming you rarely need the wrap-around; what you need is the property that producers (the network reader) and the consumer (the render loop) never block each other. A plain mutable array or string held in a ref gives you that.",
      },
      {
        type: "code",
        language: "tsx",
        caption: "Pattern sketch: buffer in a ref, flush once per animation frame.",
        code: `function useCoalescedStream() {
  const [text, setText] = useState("");
  const pending = useRef("");
  const frame = useRef<number | null>(null);

  const flush = useCallback(() => {
    frame.current = null;
    if (!pending.current) return;
    const chunk = pending.current;
    pending.current = "";
    setText((prev) => prev + chunk);
  }, []);

  const push = useCallback((delta: string) => {
    pending.current += delta; // no React work here
    if (frame.current === null) {
      frame.current = requestAnimationFrame(flush);
    }
  }, [flush]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  return { text, push };
}`,
      },
      {
        type: "paragraph",
        text: "However many chunks land between two frames, React sees one update. The scheduling cost is a single rAF callback, and the browser aligns it with paint. When the tab is hidden, rAF pauses, so also flush on visibilitychange or on the stream's done event so nothing is left in the buffer.",
      },
      { type: "heading", text: "Keep finished markdown stable" },
      {
        type: "paragraph",
        text: "Coalescing reduces how often you commit; memoization reduces what each commit costs. Only the trailing block of a streaming message changes, so completed blocks should not re-render. The Copilot's MarkdownText component marks only the last block with the streaming cursor class, which is the hook you would pair with React.memo on earlier blocks.",
      },
      { type: "heading", text: "How to verify it yourself" },
      {
        type: "list",
        items: [
          "Open React DevTools Profiler and record one streamed answer in each strategy; compare commit counts.",
          "Use the Chrome Performance panel and look at long tasks and dropped frames during the stream.",
          "Only then quote a number, and quote it with your device, throttling, and token rate.",
        ],
      },
    ],
  },
  {
    slug: "zero-key-rag-portfolio-nextjs-16-genui-cards",
    title: "Zero-Key RAG Portfolios in Next.js 16: Grounded GenUI Cards Without an LLM API Key",
    description:
      "How this portfolio's chat route builds grounded answers, citations and generative UI cards locally, and only upgrades the narrative when a Gemini or OpenAI key exists, all over one SSE contract.",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-25",
    readingTimeMinutes: 7,
    tags: ["Next.js 16", "RAG", "Generative UI", "SSE"],
    relatedProjectId: "nayan-ai-dashboards",
    blocks: [
      {
        type: "callout",
        title: "Editor's note (December 2026)",
        text: "The copilot and AI UX lab described here were retired from this site. The code is preserved at https://github.com/rana-abhishek/portfolio/tree/2ba7356cb201bd0fb4431b42120e932aaa53f241.",
      },
      {
        type: "paragraph",
        text: "A portfolio demo that breaks when an API key is missing, rate-limited or leaked is a poor demo. This site's Copilot is designed so the structured, trustworthy parts of an answer (citations, tool traces, UI cards) never depend on a model. A model, when configured, only rewrites the narrative.",
      },
      { type: "heading", text: "The fallback chain" },
      {
        type: "paragraph",
        text: "The POST handler in src/app/api/chat/route.ts runs this sequence:",
      },
      {
        type: "list",
        items: [
          "buildLocalAiResponse(prompt, mode) in src/lib/ai-engine.ts always runs first. It matches the prompt to a topic and returns an AiStreamPayload: tools used, an answer, citations, cards and follow-up suggestions, with mode 'local-rag'.",
          "If GEMINI_API_KEY is set, tryLiveGeminiText() asks Gemini for text. On success the payload's answer is replaced and mode becomes 'gemini'.",
          "Otherwise, if OPENAI_API_KEY is set, tryLiveOpenAiText() does the same and mode becomes 'openai'.",
          "If neither returns text, the local answer is streamed as-is. No key is required and nothing is left empty.",
        ],
      },
      {
        type: "code",
        language: "ts",
        caption: "Simplified from src/app/api/chat/route.ts",
        code: `const payload = buildLocalAiResponse(prompt, body.mode);

const gemini = await tryLiveGeminiText(prompt, body.mode);
if (gemini) {
  payload.answer = gemini;
  payload.mode = "gemini";
} else {
  const openai = await tryLiveOpenAiText(prompt, body.mode);
  if (openai) {
    payload.answer = openai;
    payload.mode = "openai";
  }
}`,
      },
      { type: "heading", text: "One typed payload" },
      {
        type: "paragraph",
        text: "Because every path produces an AiStreamPayload, the client has a single contract. GenerativeCard is a discriminated union (projects, timeline, skills, role_fit, architecture), so the UI can switch on card.type and TypeScript checks every case.",
      },
      {
        type: "code",
        language: "ts",
        caption: "Excerpt from src/lib/ai-engine.ts",
        code: `export interface AiStreamPayload {
  toolsUsed: { name: string; status: "completed"; durationMs: number; summary: string }[];
  answer: string;
  citations: { id: string; source: string; snippet: string }[];
  cards: GenerativeCard[];
  suggestions: string[];
  mode: "local-rag" | "openai" | "gemini";
}`,
      },
      { type: "heading", text: "The SSE event order" },
      {
        type: "paragraph",
        text: "The handler emits named events from a ReadableStream: tool_start and tool_result for each tool, token events carrying the answer in small deltas, then citations, one ui_card event per card, and finally done with the mode and suggestions. The client parses frames by splitting on blank lines and dispatching on the event name.",
      },
      { type: "heading", text: "Why grounding stays local" },
      {
        type: "paragraph",
        text: "Citations and cards are built from the same typed data module that renders the page (src/data/portfolio.ts). A live model never invents a citation because it never produces one: it only supplies narrative text. That is also why the portfolio data and the engine must be edited together.",
      },
      {
        type: "callout",
        title: "Scope of 'RAG' here",
        text: "Retrieval is keyword and topic matching over a small curated knowledge base, not vector search. That is the right size for a personal site, and it keeps the demo deterministic and free of keys. Swap the retrieval step for embeddings if your corpus grows.",
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function getSortedArticles(): Article[] {
  return [...ARTICLES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
