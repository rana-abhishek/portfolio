/**
 * Client-safe slice of the portfolio data (identity, projects, knowledge chunks) for Abhishek Rana.
 * Sourced from Abhishek Rana's resume (BlinkRx, Tata 1MG, Nayan Technologies, True Web Solutions, GGSIPU).
 */

export interface ProjectCaseStudy {
  id: string;
  title: string;
  category: "Real-Time SSE & Geo" | "AI Platform UX" | "Design Systems & Infra" | "SEO & Web Perf";
  role: string;
  timeframe: string;
  tagline: string;
  problem: string;
  solution: string;
  impact: string[];
  stack: string[];
  architectureNodes: { step: string; detail: string }[];
}

export const CLIENT_PORTFOLIO_DATA = {
  identity: {
    name: "Abhishek Rana",
    monogram: "AR",
    title: "Senior AI Frontend Engineer",
    yearsExperience: 8,
    location: "Gurugram / Delhi, India",
    availability: "Senior Software Engineer @ BlinkRx (BH) • Open to Building Together, Roles & Coffee Chats",
    email: "hello@abhishekrana.dev",
    phone: "+91 8130186161",
    github: "https://github.com/rana-abhishek",
    linkedin: "https://www.linkedin.com/in/09-07-1996-abhishek-rana/",
    website: "https://abhishekrana.dev",
    education: {
      degree: "B.Tech in Computer Science Engineering",
      institution: "Guru Gobind Singh Indraprastha University",
      location: "Delhi, India",
    },
    resumeNote: "Grounded in Abhishek Rana's Resume (BlinkRx • Tata 1MG • Nayan AI • True Web Solutions)",
  },

  projects: [
    {
      id: "tata-1mg-sse-notifications",
      title: "Real-Time Order & Warehouse Alerting (SSE + Redis)",
      category: "Real-Time SSE & Geo",
      role: "Software Development Engineer III — Tata 1MG",
      timeframe: "2022 – 2024",
      tagline:
        "Low-latency Server-Sent Events (SSE) & Redis notification architecture powering 1-hour healthcare deliveries.",
      problem:
        "Polling-based order status updates introduced notification lag, contributing to SLA misses during peak 1-hour delivery windows.",
      solution:
        "Built a real-time push notification pipeline backed by Redis pub/sub and Server-Sent Events (SSE), surfacing instant operational alerts to fulfillment teams.",
      impact: [
        "Decreased order SLA breaches by 20% across live fulfillment operations.",
        "Directly enabled Tata 1MG's 1-hour delivery promise.",
        "Paired with automated AWS CI/CD pipelines for consistent multi-project deployment.",
      ],
      stack: ["React", "Server-Sent Events (SSE)", "Redis", "AWS", "CI/CD"],
      architectureNodes: [
        { step: "1. Redis Pub/Sub", detail: "Streams order state & SLA risk events in real time" },
        { step: "2. SSE Push Channel", detail: "Persistent HTTP event stream with auto-reconnect" },
        { step: "3. React Alert Store", detail: "Predictable Redux/state updates without polling overhead" },
        { step: "4. AWS CI/CD Gate", detail: "Standardized custom AWS deployment pipeline" },
      ],
    },
    {
      id: "tata-1mg-mapping-engine",
      title: "Google Mapping Engine & Warehouse Service Zones",
      category: "Real-Time SSE & Geo",
      role: "SDE III (Lead of 4 Frontend Engineers) — Tata 1MG",
      timeframe: "2022 – 2024",
      tagline:
        "Interactive polygon & geo-fencing engine published as a reusable NPM package to define warehouse 1-hour delivery zones.",
      problem:
        "Operations teams lacked an accurate, self-serve visual tool to draw, edit, and validate hyper-local warehouse service boundaries.",
      solution:
        "Spearheaded planning and development of a Google Mapping Engine in React, packaged as an internal NPM module and deployed on AWS.",
      impact: [
        "Unlocked precise hyper-local serviceability zones for 1-hour deliveries.",
        "Packaged cleanly as a reusable NPM library shared across teams.",
        "Led 4 frontend engineers through design, code reviews, and launch.",
      ],
      stack: ["React", "Google Maps API", "NPM Package", "AWS", "JavaScript (ES6+)"],
      architectureNodes: [
        { step: "1. Geo Polygon Editor", detail: "Interactive zone drawing & overlap validation" },
        { step: "2. NPM Module Core", detail: "Versioned, tree-shakeable React mapping primitives" },
        { step: "3. Serviceability Sync", detail: "Maps warehouse polygons to checkout ETA logic" },
        { step: "4. AWS Cloud Hosting", detail: "Deployed via standardized CI/CD service" },
      ],
    },
    {
      id: "nayan-ai-dashboards",
      title: "Nayan AI — Real-Time Road Event Dashboards & SaaS API",
      category: "AI Platform UX",
      role: "Software Development Engineer, Web — Nayan Technologies",
      timeframe: "2018 – 2022",
      tagline:
        "Client-facing & internal real-time AI performance monitoring dashboards backed by a Node.js SaaS API handling 1,000+ AI data requests/day.",
      problem:
        "Enterprise clients needed live visibility into computer-vision road-event detection accuracy and throughput without manual reporting delays.",
      solution:
        "Built real-time AI performance dashboards in Angular alongside a Node.js SaaS backend API, deployed on AWS/GCP with Nginx, SSL, PM2, and New Relic.",
      impact: [
        "Drove a 20% increase in daily active users across client and internal dashboards.",
        "Scaled Node.js API server from scratch to 1,000+ AI requests/day.",
        "Improved Core Web Vitals by 20% and cut deployment time to 5 minutes via GitHub Actions.",
      ],
      stack: ["Angular", "Node.js", "AWS / GCP", "Nginx", "New Relic", "PM2", "GitHub Actions"],
      architectureNodes: [
        { step: "1. AI Inference Feed", detail: "Streams detected road-event telemetry & metrics" },
        { step: "2. Node.js SaaS API", detail: "Aggregates & serves 1,000+ daily AI requests" },
        { step: "3. Real-Time Dashboard", detail: "Client & internal AI performance views (+20% DAU)" },
        { step: "4. Cloud Ops Stack", detail: "Nginx + Let's Encrypt SSL + PM2 + New Relic APM" },
      ],
    },
    {
      id: "tata-1mg-generic-form-and-seo",
      title: "Low-Code Generic Form Library & React SEO Revamp",
      category: "Design Systems & Infra",
      role: "SDE III (Tata 1MG) & SDE Web (Nayan Technologies)",
      timeframe: "2019 – 2024",
      tagline:
        "Schema-driven low-code/no-code UI form library (+20% consistency) paired with modern React SEO rewrites (+25% SEO & traffic).",
      problem:
        "Duplicate form logic slowed product squads at Tata 1MG, while legacy HTML/Angular pages at Nayan hurt SEO rankings and load speed.",
      solution:
        "Engineered a reusable Generic Form UI library in React at Tata 1MG, and led the HTML/Angular-to-React website migration with technical SEO & bundle optimizations at Nayan.",
      impact: [
        "Improved cross-application UI consistency and dev velocity by 20% (Tata 1MG).",
        "Boosted SEO score by 25% and organic site traffic by 25% (Nayan).",
        "Reduced First Input Delay (FID) by 25% on earlier ERP/CRM web apps.",
      ],
      stack: ["React", "Redux Toolkit", "HTML5 / CSS3", "Technical SEO", "GitHub Actions", "Docker"],
      architectureNodes: [
        { step: "1. Schema Form Engine", detail: "Low-code JSON config → validated React UI controls" },
        { step: "2. Modern React Rewrite", detail: "Replaced legacy markup with fast responsive React" },
        { step: "3. Technical SEO Layer", detail: "Semantic structure, speed tuning & +25% score lift" },
        { step: "4. Automated CI/CD", detail: "AWS service pipelines & 5-minute GitHub Actions" },
      ],
    },
  ] as ProjectCaseStudy[],
};
