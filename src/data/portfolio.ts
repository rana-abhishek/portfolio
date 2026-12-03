/**
 * Grounded portfolio data & AI Copilot knowledge base for Abhishek Rana.
 * Sourced from Abhishek Rana's resume (Tata 1MG, Nayan Technologies, True Web Solutions, GGSIPU).
 */

export type AudienceLens = "recruiter" | "architect" | "founder";

export interface HeroMetric {
  label: string;
  value: string;
  detail: string;
}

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

export interface ExperienceItem {
  id: string;
  period: string;
  era: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  group: string;
  focus: string;
  skills: { name: string; level: number; years: string }[];
}

export interface KnowledgeChunk {
  id: string;
  source: string;
  section: string;
  content: string;
  tags: string[];
}

export interface ResultArea {
  id: string;
  label: string;
  records: { metric: string; detail: string; project: string }[];
}

export const PORTFOLIO_DATA = {
  identity: {
    name: "Abhishek Rana",
    monogram: "AR",
    title: "Senior AI Frontend Engineer (SDE III)",
    yearsExperience: 7,
    location: "Gurugram / Delhi, India",
    availability: "SDE III @ Tata 1MG • Open to Building Together, Roles & Coffee Chats",
    email: "abhishek971996@gmail.com",
    phone: "+91 8130186161",
    github: "https://github.com/rana-abhishek",
    linkedin: "https://www.linkedin.com/in/abhishek-rana/",
    website: "https://abhishekrana.dev",
    education: {
      degree: "B.Tech in Computer Science Engineering",
      institution: "Guru Gobind Singh Indraprastha University",
      location: "Delhi, India",
    },
    resumeNote: "Grounded in Abhishek Rana's Resume (Tata 1MG • Nayan AI • True Web Solutions)",
  },

  lenses: {
    recruiter: {
      label: "Hiring Manager / Recruiter",
      badge: "7+ Yrs Frontend • SDE III @ Tata 1MG • Ex-Nayan AI",
      headline: "Senior AI Frontend Engineer shipping real-time, high-scale web products.",
      subheadline:
        "7+ years crafting production React, Next.js, Angular, and Node.js applications—leading frontend teams at Tata 1MG (SSE + Redis real-time systems, 1-hour delivery geo-engines) and building AI performance dashboards & +25% SEO growth at Nayan Technologies.",
      metrics: [
        { label: "Experience", value: "7+ yrs", detail: "2018–Present • SDE III leading 4 FE devs" },
        { label: "Order Breaches", value: "-20%", detail: "Redis + SSE real-time notification system" },
        { label: "SEO & Traffic", value: "+25%", detail: "React rewrite & Web Vitals (+20%) at Nayan AI" },
        { label: "UI Velocity", value: "+20%", detail: "Low-code Generic Form UI library @ Tata 1MG" },
      ] as HeroMetric[],
    },
    architect: {
      label: "Staff / Frontend Peer",
      badge: "React • SSE & Redis • Reusable Packages • Cloud CI/CD",
      headline: "Bridging real-time event streams, modular UI libraries, and cloud delivery.",
      subheadline:
        "From SSE + Redis notification pipelines and custom NPM mapping packages at Tata 1MG to Node.js AI data APIs, Nginx/PM2 tuning, and GitHub Actions 5-minute CI/CD pipelines at Nayan Technologies.",
      metrics: [
        { label: "Real-Time Pipeline", value: "SSE + Redis", detail: "Sub-hour operational alerting (-20% breaches)" },
        { label: "Deploy Speed", value: "5 min CI/CD", detail: "AWS service pipeline & GitHub Actions" },
        { label: "AI API Throughput", value: "1,000+/day", detail: "Node.js SaaS backend feeding AI web apps" },
        { label: "FID / Web Vitals", value: "-25% FID", detail: "Event optimization & +20% Vitals lift" },
      ] as HeroMetric[],
    },
    founder: {
      label: "Founder / Product Lead",
      badge: "1-Hour Delivery UX • Real-Time AI Dashboards • Growth SEO",
      headline: "Turning AI pipelines and complex operations into fast, high-trust interfaces.",
      subheadline:
        "I own outcomes end-to-end: shipped Tata 1MG's warehouse Google Mapping Engine for 1-hour deliveries, scaled Nayan's real-time AI performance dashboards (+20% daily users), and drove +25% organic traffic through technical SEO.",
      metrics: [
        { label: "Delivery Goal", value: "1-Hr SLA", detail: "Google Mapping Engine + SSE alerting" },
        { label: "AI Dashboard Users", value: "+20% DAU", detail: "Client & internal real-time AI telemetry" },
        { label: "Organic Traffic", value: "+25%", detail: "HTML-to-React revamp & +25% SEO score" },
        { label: "Team Leadership", value: "4 Devs", detail: "Architecture, code reviews, 1:1s & delivery" },
      ] as HeroMetric[],
    },
  },

  projects: [
    {
      id: "tata-1mg-sse-notifications",
      title: "Real-Time Order & Warehouse Alerting (SSE + Redis)",
      category: "Real-Time SSE & Geo",
      role: "Software Development Engineer III — Tata 1MG",
      timeframe: "2022 – Present",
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
      timeframe: "2022 – Present",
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
      timeframe: "2019 – Present",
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

  experience: [
    {
      id: "exp-tata-1mg",
      period: "03/2022 – Present",
      era: "Tata 1MG • SDE III (Team Lead)",
      role: "Software Development Engineer III",
      company: "Tata 1MG — Healthcare Platform",
      location: "Gurugram, India",
      summary:
        "Leading a team of 4 frontend developers building mission-critical React applications, real-time SSE/Redis systems, geo-mapping tools, and shared UI libraries.",
      highlights: [
        "Led 4 frontend engineers across design, architecture, code reviews, 1:1 mentoring, and sprint delivery.",
        "Spearheaded Google Mapping Engine (React, AWS, NPM package) to define warehouse zones for 1-Hour Deliveries.",
        "Built real-time notification system using Redis & SSE, cutting order breaches by 20%.",
        "Built a custom AWS CI/CD pipeline as an internal service and shipped a low-code Generic Form UI library (+20% consistency).",
      ],
      stack: ["React", "Redux Toolkit", "SSE", "Redis", "AWS", "NPM Packages", "CI/CD"],
    },
    {
      id: "exp-nayan",
      period: "12/2018 – 03/2022",
      era: "Nayan Technologies • AI Platform",
      role: "Software Development Engineer, Web",
      company: "Nayan Technologies — Real-Time Road Events AI Platform",
      location: "Delhi, India",
      summary:
        "Owned company web apps (React & Angular), real-time AI performance monitoring dashboards, Node.js SaaS APIs, and AWS/GCP cloud deployment infrastructure.",
      highlights: [
        "Migrated legacy site to modern React, improving SEO score by 25%, traffic by 25%, and page load speed.",
        "Built real-time AI performance dashboards (client-facing & internal Angular), boosting daily users by 20%.",
        "Scaled a Node.js backend API server from zero to 1,000+ AI data requests/day.",
        "Configured AWS/GCP servers (Nginx, Let's Encrypt SSL, New Relic, PM2) for +20% Web Vitals and 5-minute GitHub Actions CI/CD.",
      ],
      stack: ["React", "Angular", "Node.js", "AWS", "GCP", "Nginx", "New Relic", "PM2", "GitHub Actions"],
    },
    {
      id: "exp-true-web",
      period: "01/2018 – 12/2018",
      era: "True Web Solutions • Foundations",
      role: "Front-end Developer",
      company: "True Web Solutions — ERP & CRM Solutions",
      location: "Delhi, India",
      summary:
        "Built responsive, fast ERP and CRM web interfaces from design mockups with focus on layout precision and input responsiveness.",
      highlights: [
        "Delivered 15 responsive web pages from PSDs within 2 weeks using HTML5 and CSS Flexbox & Grid.",
        "Optimized JavaScript/jQuery event handling and API communication, decreasing First Input Delay (FID) by 25%.",
      ],
      stack: ["JavaScript", "HTML5", "CSS3 (Flexbox & Grid)", "jQuery"],
    },
  ] as ExperienceItem[],

  skillGroups: [
    {
      group: "AI Frontend, Real-Time & Core Web",
      focus: "Production UI architecture, streaming, and web performance",
      skills: [
        { name: "React, Redux & Redux Toolkit", level: 97, years: "6+ yrs" },
        { name: "JavaScript (ES6+), HTML5 & CSS3 (Flex/Grid)", level: 98, years: "7+ yrs" },
        { name: "Real-Time SSE, Redis & AI Dashboards", level: 93, years: "5+ yrs" },
        { name: "Next.js App Router, Technical SEO & Web Vitals", level: 94, years: "5+ yrs" },
      ],
    },
    {
      group: "Backend, Cloud & DevOps Craft",
      focus: "Full-stack ownership from Node.js APIs to AWS/GCP deploys",
      skills: [
        { name: "Node.js & GraphQL / REST APIs", level: 91, years: "5+ yrs" },
        { name: "AWS, GCP, Nginx, PM2 & New Relic", level: 89, years: "5+ yrs" },
        { name: "CI/CD (GitHub Actions, AWS Pipelines) & Docker", level: 90, years: "5+ yrs" },
        { name: "Angular / AngularJS & Shared NPM Libraries", level: 88, years: "4+ yrs" },
      ],
    },
  ] as SkillGroup[],

  knowledgeChunks: [
    {
      id: "chunk-1",
      source: "Tata 1MG: SSE + Redis Real-Time Notifications",
      section: "Streaming & Alerting",
      content:
        "Abhishek built a real-time notification system at Tata 1MG using Redis and Server-Sent Events (SSE), decreasing order breaches by 20% and enabling 1-hour healthcare deliveries.",
      tags: ["sse", "redis", "streaming", "real-time", "tata 1mg", "notifications"],
    },
    {
      id: "chunk-2",
      source: "Tata 1MG: Google Mapping Engine & Generic Form UI",
      section: "Architecture & Leadership",
      content:
        "As SDE III leading 4 frontend developers, Abhishek spearheaded a Google Mapping Engine (React, AWS, NPM package) for warehouse service zones and built a low-code Generic Form UI library improving cross-app consistency by 20%.",
      tags: ["leadership", "react", "maps", "npm", "design system", "generic form"],
    },
    {
      id: "chunk-3",
      source: "Nayan Technologies: AI Dashboards & Node.js SaaS API",
      section: "AI Platform & Cloud Ops",
      content:
        "At Nayan Technologies (an AI platform for real-time road events), Abhishek created client & internal real-time AI performance dashboards (+20% daily users) and built a Node.js SaaS API serving 1,000+ AI requests/day.",
      tags: ["ai", "dashboards", "nayan", "nodejs", "angular", "saas"],
    },
    {
      id: "chunk-4",
      source: "Nayan & True Web: SEO, Core Web Vitals & CI/CD",
      section: "SEO & Web Performance",
      content:
        "Abhishek boosted Nayan's SEO score by 25% and traffic by 25% via a React revamp, improved Web Vitals by 20% (Nginx, SSL, New Relic, PM2 on AWS/GCP), cut deploys to 5 min via GitHub Actions, and reduced FID by 25% at True Web Solutions.",
      tags: ["seo", "web vitals", "fid", "aws", "gcp", "github actions", "performance"],
    },
  ] as KnowledgeChunk[],

  practicePillars: [
    {
      title: "Real-Time Streaming & Operational Speed",
      body: "At Tata 1MG, I replaced laggy polling with Redis + Server-Sent Events (SSE) for instant warehouse alerts—cutting order breaches by 20% and powering 1-hour deliveries. In AI UIs, the same event-stream discipline keeps token rendering at locked 60fps.",
    },
    {
      title: "AI Telemetry & Full-Stack Ownership",
      body: "At Nayan Technologies (real-time road-event AI), I built both the Node.js SaaS API (1,000+ AI requests/day) and the real-time AI performance dashboards—driving a 20% lift in daily active users across client and internal teams.",
    },
    {
      title: "Reusable UI Platforms & Low-Code Systems",
      body: "Leading 4 frontend engineers at Tata 1MG, I packaged our Google Mapping Engine as a reusable NPM module and created a low-code/no-code Generic Form UI library—improving consistency and delivery velocity by 20%.",
    },
    {
      title: "Technical SEO, Web Vitals & 5-Min CI/CD",
      body: "Performance goes beyond React components: I raised Nayan's SEO score and traffic by 25%, lifted Web Vitals by 20% across AWS/GCP (Nginx, PM2, New Relic), cut FID by 25%, and automated deploys down to 5 minutes.",
    },
  ],

  whenToBringMeIn: [
    "Streaming AI, real-time dashboards, or SSE/WebSocket web apps where latency and UI responsiveness directly impact SLA or user trust.",
    "Frontend platforms scaling across multiple squads that need reusable React libraries, mapping/canvas engines, or low-code form systems.",
    "Teams seeking a hands-on SDE III / Senior AI Frontend lead who pairs React + Next.js + SEO mastery with AWS/GCP, Node.js, and CI/CD ownership.",
  ],

  resultsByArea: [
    {
      id: "streaming",
      label: "Real-Time & AI UX",
      records: [
        { metric: "-20%", detail: "order SLA breaches via Redis + SSE real-time notification system", project: "Tata 1MG" },
        { metric: "1-Hr SLA", detail: "warehouse service zones & live alerting powering 1-hour deliveries", project: "Tata 1MG" },
        { metric: "+20% DAU", detail: "increase in daily users on real-time AI performance dashboards", project: "Nayan AI" },
        { metric: "1,000+/day", detail: "AI data requests handled by self-built Node.js SaaS API", project: "Nayan AI" },
      ],
    },
    {
      id: "perf",
      label: "SEO & Web Vitals",
      records: [
        { metric: "+25%", detail: "SEO score improvement & faster load times after React modernization", project: "Nayan AI" },
        { metric: "+25%", detail: "website traffic growth following scratch-built React revamp", project: "Nayan AI" },
        { metric: "+20%", detail: "Core Web Vitals improvement with Nginx, SSL, PM2 & New Relic", project: "Nayan AI" },
        { metric: "-25% FID", detail: "reduction in First Input Delay via optimized JS event handling", project: "True Web Solutions" },
      ],
    },
    {
      id: "systems",
      label: "Platforms & Leadership",
      records: [
        { metric: "4 Devs", detail: "frontend engineering team led across architecture, code reviews & 1:1s", project: "Tata 1MG" },
        { metric: "+20%", detail: "cross-app UI consistency via low-code Generic Form UI library", project: "Tata 1MG" },
        { metric: "NPM Pkg", detail: "reusable Google Mapping Engine built in React & deployed on AWS", project: "Tata 1MG" },
        { metric: "5 min", detail: "deployment cycle achieved via GitHub Actions & custom AWS CI/CD", project: "Nayan AI & 1MG" },
      ],
    },
    {
      id: "craft",
      label: "AI Lab & Career Arc",
      records: [
        { metric: "7+ yrs", detail: "production frontend & full-stack web engineering (Jan 2018–Present)", project: "Career Arc" },
        { metric: "15 pages", detail: "responsive Flexbox/Grid web delivery within 2-week sprint", project: "True Web Solutions" },
        { metric: "B.Tech CSE", detail: "Computer Science Engineering — Guru Gobind Singh Indraprastha Univ.", project: "Education" },
        { metric: "<16 ms", detail: "60fps target demonstrated in interactive RAF Streaming Benchmark", project: "AI UX Lab" },
      ],
    },
  ] as ResultArea[],
};
