import { PORTFOLIO_DATA, type ExperienceItem, type ProjectCaseStudy } from "@/data/portfolio";

export type GenerativeCard =
  | { type: "projects"; items: ProjectCaseStudy[] }
  | { type: "timeline"; items: ExperienceItem[] }
  | { type: "skills"; groups: typeof PORTFOLIO_DATA.skillGroups }
  | {
      type: "role_fit";
      score: number;
      matchedSkills: string[];
      gapsOrNotes: string[];
      recommendedProjects: string[];
    }
  | {
      type: "architecture";
      title: string;
      nodes: { step: string; detail: string }[];
    };

export interface AiStreamPayload {
  toolsUsed: { name: string; status: "completed"; durationMs: number; summary: string }[];
  answer: string;
  citations: { id: string; source: string; snippet: string }[];
  cards: GenerativeCard[];
  suggestions: string[];
  mode: "local-rag" | "openai" | "gemini";
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "have", "are", "was",
  "you", "about", "what", "how", "can", "into", "will", "more", "years", "experience",
  "looking", "need", "role", "team", "work", "using", "build", "make", "show",
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function analyzeJobDescription(jdText: string): AiStreamPayload {
  const lower = jdText.toLowerCase();
  const skillChecks = [
    { label: "React / Next.js & Modern JS (ES6+)", terms: ["react", "next", "nextjs", "next.js", "javascript", "es6", "frontend"] },
    { label: "State & Reusable UI Libraries (Redux / Generic Form)", terms: ["redux", "typescript", "library", "design system", "form", "ui", "component"] },
    { label: "Real-Time Streaming (SSE / Redis / WebSockets)", terms: ["sse", "stream", "streaming", "redis", "real-time", "realtime", "notification", "websocket"] },
    { label: "AI Dashboards & SaaS APIs (Node.js / AI)", terms: ["ai", "llm", "dashboard", "node", "nodejs", "api", "saas", "generative"] },
    { label: "SEO & Core Web Vitals Optimization", terms: ["seo", "vitals", "fid", "performance", "perf", "lighthouse", "optimization"] },
    { label: "Cloud, DevOps & CI/CD (AWS / GCP / GitHub Actions)", terms: ["aws", "gcp", "docker", "ci/cd", "cicd", "github actions", "nginx", "linux", "terraform", "kubernetes", "k8s"] },
    { label: "Engineering Leadership (Team of 4, 1:1s, Reviews)", terms: ["lead", "mentor", "senior", "staff", "sde", "team", "architecture"] },
    { label: "Angular / GraphQL Cross-Stack Versatility", terms: ["angular", "graphql", "html", "css"] },
  ];

  const matchedSkills = skillChecks
    .filter((s) => s.terms.some((t) => lower.includes(t)))
    .map((s) => s.label);

  const effectiveMatches =
    matchedSkills.length > 0
      ? matchedSkills
      : [
          "React / Next.js & Modern JS (ES6+)",
          "Real-Time Streaming (SSE / Redis)",
          "AI Dashboards, SEO & Cloud CI/CD",
        ];

  const score = Math.min(98, 78 + effectiveMatches.length * 3);

  const gapsOrNotes: string[] = [];
  if (lower.includes("python") || lower.includes("pytorch") || lower.includes("fine-tun")) {
    gapsOrNotes.push(
      "Primary depth is Frontend Architecture, Node.js SaaS APIs, and AI product dashboards rather than training ML weights in Python."
    );
  }
  if (gapsOrNotes.length === 0) {
    gapsOrNotes.push(
      "Strong direct overlap across frontend leadership (BlinkRx, Tata 1MG), real-time SSE/Redis systems, AI dashboards (Nayan), and SEO/Web Vitals."
    );
  }

  return {
    mode: "local-rag",
    toolsUsed: [
      {
        name: "parse_job_requirements",
        status: "completed",
        durationMs: 38,
        summary: `Extracted ${effectiveMatches.length} capability clusters`,
      },
      {
        name: "score_resume_alignment",
        status: "completed",
        durationMs: 61,
        summary: `Computed ${score}% match against BlinkRx, Tata 1MG, Nayan AI & True Web experience`,
      },
    ],
    answer: `Based on the role requirements, **${PORTFOLIO_DATA.identity.name}** is a **${score}% match** [1][3].\n\nCurrently **Senior Software Engineer at BlinkRx (BH)**, technical lead for blinkrx.com, blinkhealth.com and internal dashboards [5]. Previously **SDE III at Tata 1MG** leading 4 frontend engineers (SSE + Redis real-time alerting, Google Mapping Engine, low-code Generic Form library) and **SDE Web at Nayan Technologies** (real-time AI road-event dashboards, Node.js SaaS API, +25% SEO & +20% Web Vitals) [1][2][3].`,
    citations: [
      {
        id: "1",
        source: PORTFOLIO_DATA.knowledgeChunks[0].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[0].content,
      },
      {
        id: "2",
        source: PORTFOLIO_DATA.knowledgeChunks[1].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[1].content,
      },
      {
        id: "3",
        source: PORTFOLIO_DATA.knowledgeChunks[2].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[2].content,
      },
      {
        id: "5",
        source: PORTFOLIO_DATA.knowledgeChunks[4].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[4].content,
      },
    ],
    cards: [
      {
        type: "role_fit",
        score,
        matchedSkills: effectiveMatches,
        gapsOrNotes,
        recommendedProjects: [
          "Real-Time Order & Warehouse Alerting (SSE + Redis)",
          "Nayan AI — Real-Time Road Event Dashboards & SaaS API",
        ],
      },
      {
        type: "projects",
        items: [PORTFOLIO_DATA.projects[0], PORTFOLIO_DATA.projects[2]],
      },
    ],
    suggestions: [
      "Tell me about Abhishek's SSE + Redis system at Tata 1MG",
      "What AI work did he ship at Nayan Technologies?",
      "Summarize his 7+ years career trajectory",
    ],
  };
}

export function buildLocalAiResponse(prompt: string, modeHint?: string): AiStreamPayload {
  const lower = prompt.toLowerCase();
  const keywords = extractKeywords(prompt);

  if (modeHint === "jd-fit" || lower.includes("job description") || lower.includes("fit") || prompt.length > 220) {
    return analyzeJobDescription(prompt);
  }

  // Blink questions belong to the career answer below, even when they mention dashboards or projects.
  const asksAboutBlink = lower.includes("blink");

  // Streaming / SSE / Redis / Tata 1MG Mapping / 60fps
  if (
    !asksAboutBlink &&
    (lower.includes("stream") ||
    lower.includes("sse") ||
    lower.includes("redis") ||
    lower.includes("latency") ||
    lower.includes("fps") ||
    lower.includes("1mg") ||
    lower.includes("mapping"))
  ) {
    const sseProj = PORTFOLIO_DATA.projects[0];
    return {
      mode: "local-rag",
      toolsUsed: [
        {
          name: "retrieve_tata1mg_architecture",
          status: "completed",
          durationMs: 34,
          summary: "Loaded SSE + Redis notification pipeline & 60fps UI patterns",
        },
        {
          name: "render_architecture_card",
          status: "completed",
          durationMs: 18,
          summary: "Generated 4-stage real-time event architecture",
        },
      ],
      answer: `Abhishek pairs production **Server-Sent Events (SSE) + Redis** experience at **Tata 1MG** with high-FPS React rendering patterns [1]:\n\n1. **Production SSE + Redis (Tata 1MG):** Built a real-time notification pipeline that cut order SLA breaches by **20%** and enabled **1-hour deliveries** [1].\n2. **Hyper-Local Geo & Mapping Engine:** Spearheaded Tata 1MG's Google Mapping Engine (React, AWS, custom NPM package) to define warehouse service zones [2].\n3. **60fps Token Streaming Pattern:** In the AI UX Lab (/lab), you can test how coalescing SSE chunks with \`requestAnimationFrame\` avoids redundant React commits during high-speed LLM bursts.`,
      citations: [
        {
          id: "1",
          source: PORTFOLIO_DATA.knowledgeChunks[0].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[0].content,
        },
        {
          id: "2",
          source: PORTFOLIO_DATA.knowledgeChunks[1].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[1].content,
        },
      ],
      cards: [
        {
          type: "architecture",
          title: sseProj.title,
          nodes: sseProj.architectureNodes,
        },
      ],
      suggestions: [
        "What AI systems did Abhishek build at Nayan Technologies?",
        "How did he improve SEO and Web Vitals?",
        "Summarize his 7+ years career trajectory",
      ],
    };
  }

  // AI Platform / Nayan / Projects query
  if (
    !asksAboutBlink &&
    (lower.includes("nayan") ||
    lower.includes("project") ||
    lower.includes("dashboard") ||
    lower.includes("case study") ||
    lower.includes("ai work") ||
    lower.includes("generic form"))
  ) {
    const matched = PORTFOLIO_DATA.projects.filter((p) => {
      const hay = `${p.title} ${p.category} ${p.tagline} ${p.role} ${p.stack.join(" ")}`.toLowerCase();
      return keywords.some((k) => hay.includes(k));
    });
    const selected = matched.length > 0 ? matched.slice(0, 2) : [PORTFOLIO_DATA.projects[2], PORTFOLIO_DATA.projects[0]];

    return {
      mode: "local-rag",
      toolsUsed: [
        {
          name: "search_case_studies",
          status: "completed",
          durationMs: 29,
          summary: `Retrieved ${selected.length} verified projects from Abhishek's resume`,
        },
      ],
      answer: `Here are the flagship systems Abhishek delivered across **Tata 1MG** and **Nayan Technologies** (an AI platform for real-time road events) [1][2][3].\n\nHighlights include **-20% order breaches** via Redis + SSE, **+20% daily users** on real-time AI performance dashboards, a **1,000+ req/day Node.js SaaS API**, and a **+25% SEO & traffic lift** [1][3][4].`,
      citations: [
        {
          id: "1",
          source: PORTFOLIO_DATA.knowledgeChunks[0].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[0].content,
        },
        {
          id: "2",
          source: PORTFOLIO_DATA.knowledgeChunks[2].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[2].content,
        },
      ],
      cards: [{ type: "projects", items: selected }],
      suggestions: [
        "Explain the SSE + Redis architecture at Tata 1MG",
        "Show Abhishek's technical skills & cloud stack",
        "Check role fit with a Job Description",
      ],
    };
  }

  // Experience / Career / Timeline / Leadership
  if (
    asksAboutBlink ||
    lower.includes("experience") ||
    lower.includes("career") ||
    lower.includes("timeline") ||
    lower.includes("trajectory") ||
    lower.includes("7") ||
    lower.includes("resume") ||
    lower.includes("lead")
  ) {
    return {
      mode: "local-rag",
      toolsUsed: [
        {
          name: "query_career_timeline",
          status: "completed",
          durationMs: 26,
          summary: "Loaded BlinkRx, Tata 1MG, Nayan Technologies & True Web Solutions",
        },
      ],
      answer: `Abhishek has **7+ years** of progressive frontend & full-stack experience (since Jan 2018) with a B.Tech in CSE from **GGSIPU, Delhi**:\n\n- **BlinkRx (BH) (06/2024 – Present, Senior Software Engineer):** Technical lead on the core web team for **blinkrx.com**, **blinkhealth.com** and the internal dashboards that support them, using Next.js, Python, Terraform, AWS, Kubernetes, Docker and GitHub Actions CI/CD [5].\n- **Tata 1MG (03/2022 – 06/2024, SDE III):** Led **4 frontend developers**, shipping the Google Mapping Engine (NPM package), Redis + SSE notifications (**-20% order breaches**), custom AWS CI/CD, and a low-code Generic Form library (**+20% consistency**) [1][2].\n- **Nayan Technologies (12/2018 – 03/2022, SDE Web):** Built real-time AI road-event dashboards (**+20% daily users**), Node.js SaaS API (**1,000+ req/day**), React SEO revamp (**+25% SEO & traffic**), and AWS/GCP ops (**+20% Web Vitals**, 5-min CI/CD) [3][4].\n- **True Web Solutions (01/2018 – 12/2018):** Delivered responsive ERP/CRM UIs and cut **First Input Delay (FID) by 25%** [4].`,
      citations: [
        {
          id: "1",
          source: PORTFOLIO_DATA.knowledgeChunks[0].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[0].content,
        },
        {
          id: "2",
          source: PORTFOLIO_DATA.knowledgeChunks[1].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[1].content,
        },
        {
          id: "3",
          source: PORTFOLIO_DATA.knowledgeChunks[2].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[2].content,
        },
        {
          id: "4",
          source: PORTFOLIO_DATA.knowledgeChunks[3].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[3].content,
        },
        {
          id: "5",
          source: PORTFOLIO_DATA.knowledgeChunks[4].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[4].content,
        },
      ],
      cards: [{ type: "timeline", items: PORTFOLIO_DATA.experience }],
      suggestions: [
        "Show his core tech stack & AWS/GCP skills",
        "Tell me about his SSE + Redis real-time work",
        "Analyze fit for a Senior AI Frontend JD",
      ],
    };
  }

  // Skills / Stack / SEO / Cloud
  if (
    lower.includes("skill") ||
    lower.includes("stack") ||
    lower.includes("seo") ||
    lower.includes("aws") ||
    lower.includes("gcp") ||
    lower.includes("react") ||
    lower.includes("tech") ||
    lower.includes("vitals") ||
    lower.includes("python") ||
    lower.includes("terraform") ||
    lower.includes("kubernetes") ||
    lower.includes("k8s")
  ) {
    return {
      mode: "local-rag",
      toolsUsed: [
        {
          name: "inspect_skill_matrix",
          status: "completed",
          durationMs: 24,
          summary: "Loaded React, Node.js, SSE/Redis, SEO & Cloud CI/CD skills",
        },
      ],
      answer: `Abhishek combines deep frontend craft (**React, Redux Toolkit, ES6+, HTML5/CSS3, Angular**) with backend & cloud ownership (**Node.js, GraphQL, Redis, SSE, AWS, GCP, Nginx, PM2, New Relic, Docker, GitHub Actions**) [2][4]. At **BlinkRx (BH)** his stack also includes **Python, Terraform and Kubernetes** [5].\n\nOn SEO & Web Performance specifically, he improved **Nayan's SEO score and traffic by 25%**, boosted **Core Web Vitals by 20%**, and cut **First Input Delay (FID) by 25%** [4].`,
      citations: [
        {
          id: "4",
          source: PORTFOLIO_DATA.knowledgeChunks[3].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[3].content,
        },
        {
          id: "5",
          source: PORTFOLIO_DATA.knowledgeChunks[4].source,
          snippet: PORTFOLIO_DATA.knowledgeChunks[4].content,
        },
      ],
      cards: [{ type: "skills", groups: PORTFOLIO_DATA.skillGroups }],
      suggestions: [
        "Show flagship systems from Tata 1MG & Nayan AI",
        "Summarize his 7+ years trajectory",
        "Paste a JD in Role-Fit Analyzer",
      ],
    };
  }

  // Default overview
  return {
    mode: "local-rag",
    toolsUsed: [
      {
        name: "search_portfolio_index",
        status: "completed",
        durationMs: 31,
        summary: "Synthesized profile across BlinkRx, Tata 1MG, Nayan AI & True Web",
      },
    ],
    answer: `**${PORTFOLIO_DATA.identity.name}** is a **${PORTFOLIO_DATA.identity.title}** with **7+ years** of production web & AI platform experience (currently **Senior Software Engineer at BlinkRx (BH)** leading blinkrx.com and blinkhealth.com, previously **SDE III at Tata 1MG** and at **Nayan Technologies** building real-time AI dashboards) [1][3][5].\n\nNotable outcomes include **-20% order breaches** (Redis + SSE), **+20% daily users** on AI monitoring dashboards, **+25% SEO & traffic**, and **+20% UI consistency** via a low-code Generic Form library [1][2][3][4].`,
    citations: [
      {
        id: "1",
        source: PORTFOLIO_DATA.knowledgeChunks[0].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[0].content,
      },
      {
        id: "3",
        source: PORTFOLIO_DATA.knowledgeChunks[2].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[2].content,
      },
      {
        id: "5",
        source: PORTFOLIO_DATA.knowledgeChunks[4].source,
        snippet: PORTFOLIO_DATA.knowledgeChunks[4].content,
      },
    ],
    cards: [{ type: "projects", items: [PORTFOLIO_DATA.projects[0], PORTFOLIO_DATA.projects[2]] }],
    suggestions: [
      "Summarize Abhishek's 7+ years career trajectory",
      "Tell me about his SSE + Redis system at Tata 1MG",
      "Show his AI Frontend, SEO & Cloud skill matrix",
    ],
  };
}
