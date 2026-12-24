/**
 * Full portfolio data & AI Copilot knowledge base for Abhishek Rana (server-side).
 * Client components must import from "@/data/portfolio-client" so experience,
 * skills and hero copy stay out of the browser bundle.
 */
import { CLIENT_PORTFOLIO_DATA } from "@/data/portfolio-client";

export type { ProjectCaseStudy, KnowledgeChunk } from "@/data/portfolio-client";

export interface HeroMetric {
  label: string;
  value: string;
  detail: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  era: string;
  role: string;
  company: string;
  location?: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  group: string;
  focus: string;
  skills: { name: string; years: string }[];
}

export const PORTFOLIO_DATA = {
  ...CLIENT_PORTFOLIO_DATA,

  hero: {
    badge: "8+ Yrs Frontend • Ex-Tata 1MG • Ex-Nayan AI",
    headline: "Senior AI Frontend Engineer shipping real-time, high-scale web products.",
    subheadline:
      "8+ years building production React, Next.js, Angular, and Node.js applications. Technical lead for blinkrx.com and blinkhealth.com at BlinkRx (BH); previously led frontend at Tata 1MG and built AI performance dashboards at Nayan Technologies.",
    metrics: [
      { label: "Experience", value: "8+ yrs", detail: "2018–Present • Now leading core web apps at BlinkRx (BH)" },
      { label: "Order Breaches", value: "-20%", detail: "Redis + SSE real-time notifications @ Tata 1MG" },
      { label: "SEO & Traffic", value: "+25%", detail: "React rewrite & Web Vitals (+20%) at Nayan AI" },
      { label: "UI Velocity", value: "+20%", detail: "Low-code Generic Form UI library @ Tata 1MG" },
    ] as HeroMetric[],
  },

  experience: [
    {
      id: "exp-blinkrx",
      period: "06/2024 – Present",
      era: "BlinkRx (BH) • Core Web Technical Lead",
      role: "Senior Software Engineer",
      company: "BlinkRx (Blink Health) — Online Pharmacy Platform",
      summary:
        "Technical lead on the core web team, covering BlinkRx's main client-facing websites and the internal dashboards that support them.",
      highlights: [
        "Lead the main client-facing websites, blinkrx.com and blinkhealth.com, with the core web team.",
        "Lead multiple internal dashboards that keep both websites running day to day.",
        "Set technical direction across these apps as the core web technical lead.",
      ],
      stack: ["Next.js", "React", "Python", "Terraform", "AWS", "Kubernetes", "Docker", "GitHub Actions CI/CD"],
    },
    {
      id: "exp-tata-1mg",
      period: "03/2022 – 06/2024",
      era: "Tata 1MG • SDE III (Team Lead)",
      role: "Software Development Engineer III",
      company: "Tata 1MG — Healthcare Platform",
      location: "Gurugram, India",
      summary:
        "Led a team of 4 frontend developers building mission-critical React applications, real-time SSE/Redis systems, geo-mapping tools, and shared UI libraries.",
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
        { name: "React, Redux & Redux Toolkit", years: "6+ yrs" },
        { name: "JavaScript (ES6+), HTML5 & CSS3 (Flex/Grid)", years: "8+ yrs" },
        { name: "Real-Time SSE, Redis & AI Dashboards", years: "5+ yrs" },
        { name: "Next.js App Router, Technical SEO & Web Vitals", years: "5+ yrs" },
      ],
    },
    {
      group: "Backend, Cloud & DevOps Craft",
      focus: "Full-stack ownership from Node.js APIs to AWS/GCP deploys",
      skills: [
        { name: "Node.js & GraphQL / REST APIs", years: "5+ yrs" },
        { name: "AWS, GCP, Nginx, PM2 & New Relic", years: "5+ yrs" },
        { name: "CI/CD (GitHub Actions, AWS Pipelines) & Docker", years: "5+ yrs" },
        { name: "Python, Terraform & Kubernetes", years: "Current role" },
        { name: "Angular / AngularJS & Shared NPM Libraries", years: "4+ yrs" },
      ],
    },
  ] as SkillGroup[],
};
