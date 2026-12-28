/**
 * Client-safe slice of the portfolio data (identity, projects, knowledge chunks) for Abhishek Rana.
 * Sourced from Abhishek Rana's resume (BlinkRx, Tata 1MG, Nayan Technologies, True Web Solutions, GGSIPU).
 */

export interface ProjectCaseStudy {
  id: string;
  title: string;
  group: "demo" | "work";
  category:
    | "Real-Time SSE & Geo"
    | "AI Platform UX"
    | "Design Systems & Infra"
    | "SEO & Web Perf"
    | "Booking System"
    | "Online Store";
  role: string;
  timeframe: string;
  tagline: string;
  problem: string;
  solution: string;
  impact: string[];
  stack: string[];
  architectureNodes: { step: string; detail: string }[];
  /** Plain label shown on demo projects so nobody mistakes them for client work. */
  disclaimer?: string;
  /** Extra prose sections, rendered after the solution. */
  sections?: { id: string; title: string; paragraphs: string[]; bullets?: string[] }[];
  screenshots?: { src: string; alt: string; width: number; height: number }[];
  /** Outbound links; `event` is the analytics event name (no personal data). */
  links?: { label: string; href: string; event: string }[];
}

export const PROJECT_GROUPS = [
  { id: "demo", title: "Client-ready demos" },
  { id: "work", title: "Work experience" },
] as const;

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
      id: "clinic-booking-demo",
      group: "demo",
      title: "Clinic Booking: online appointments with no double bookings",
      category: "Booking System",
      role: "Design and full-stack build (personal project)",
      timeframe: "Dec 2026",
      tagline:
        "A booking site and front-desk dashboard for a small, fictional clinic, built to show what I would deliver to a real clinic.",
      disclaimer: "Personal demo project: a fictional clinic with simulated messages.",
      problem:
        "A small clinic often takes bookings by phone. Two people can be promised the same slot, patients forget and do not turn up, and the front desk spends the day on the phone and rewriting a paper diary.",
      solution:
        "Patients book online in four short steps and get an instant confirmation. The front desk gets a five-screen dashboard. The database itself refuses to hold two bookings for the same doctor at the same time.",
      impact: [
        "Booking in four steps: service, doctor, day and time, with instant confirmation.",
        "A second booking for a taken slot is rejected by Postgres, proven by a test against a real database.",
        "Reminder messages are written for every booking, so the clinic can see what patients would receive.",
      ],
      stack: ["Next.js", "React", "TypeScript", "Postgres", "Tailwind CSS", "Vitest", "Vercel"],
      architectureNodes: [
        { step: "1. Booking form", detail: "Patient picks service, doctor, day and time; the server rebuilds the slot list and never trusts the browser" },
        { step: "2. Server action", detail: "Validates input and inserts the appointment as a time range" },
        { step: "3. Postgres constraint", detail: "An exclusion constraint on doctor and time range decides who wins a contested slot" },
        { step: "4. Reminder log", detail: "Booking, reminder, reschedule and cancel messages are written in the same transaction (nothing is sent)" },
      ],
      sections: [
        {
          id: "booking-flow",
          title: "Patient booking flow",
          paragraphs: [
            "A patient chooses a service, a doctor, a day and a time, and the booking is confirmed straight away. No symptoms or medical details are asked for.",
            "Patients can reschedule or cancel from their appointments page until 2 hours before the visit. After that the page asks them to call the clinic.",
          ],
        },
        {
          id: "double-booking",
          title: "Double-booking protection",
          paragraphs: [
            "The check is not a look-before-you-insert in the app, because two people can pass that check at the same moment. Instead a Postgres exclusion constraint rejects any second active appointment that overlaps the same doctor's time.",
            "If two people go for the last slot, one gets it and the other is told it was just taken and picks another. A test runs this race against a real Postgres database.",
          ],
        },
        {
          id: "admin",
          title: "Front-desk dashboard",
          paragraphs: ["Five screens, each re-checking the admin role on the server:"],
          bullets: [
            "Today: one column per doctor with status counts; mark visits completed, no-show or cancelled.",
            "Calendar: day view for all doctors or one, and a week view per doctor.",
            "Appointments: search, reschedule, cancel, and add walk-in or phone bookings.",
            "Doctors and hours: services, weekly hours and days off.",
            "Reminder log: every simulated message with when it would go out.",
          ],
        },
        {
          id: "reset",
          title: "Reset demo",
          paragraphs: [
            "A Reset demo button (with a confirm step) puts the sample clinic back as it was, and the same reset runs every night. All names, numbers and emails are made-up sample data.",
          ],
        },
        {
          id: "real-client",
          title: "What a real client version adds",
          paragraphs: ["The demo deliberately stops short of three things a real clinic needs:"],
          bullets: [
            "Real WhatsApp/SMS and email messages instead of a simulated log.",
            "Secure login with real one-time codes instead of the shared demo code.",
            "Online payments instead of pay at the clinic.",
          ],
        },
      ],
      screenshots: [
        { src: "/case-studies/clinic-booking-demo/book-desktop.png", alt: "Book an appointment page on a desktop screen, showing the four steps (service, doctor, day, time) and a list of services with prices.", width: 1440, height: 900 },
        { src: "/case-studies/clinic-booking-demo/book-phone.png", alt: "The same booking page on a phone, with the step rail, a list of services and a Confirm booking button fixed to the bottom.", width: 390, height: 844 },
        { src: "/case-studies/clinic-booking-demo/admin-today-desktop.png", alt: "Front-desk Today screen on a desktop, with tabs for the five admin screens, status counts and one column for each of four doctors.", width: 1440, height: 900 },
        { src: "/case-studies/clinic-booking-demo/admin-today-phone.png", alt: "The front-desk Today screen on a phone.", width: 390, height: 844 },
        { src: "/case-studies/clinic-booking-demo/admin-reminders-desktop.png", alt: "Reminder log on a desktop, listing simulated messages with their send time, kind and channel.", width: 1440, height: 900 },
        { src: "/case-studies/clinic-booking-demo/admin-reminders-phone.png", alt: "The reminder log on a phone.", width: 390, height: 844 },
      ],
      links: [
        { label: "Try the live demo", href: "https://clinic.abhishekrana.dev", event: "demo_link_clicked" },
        { label: "View code on GitHub", href: "https://github.com/rana-abhishek/clinic-booking", event: "demo_code_clicked" },
      ],
    },
    {
      id: "kairi-lane-store-demo",
      group: "demo",
      title: "Kairi Lane: an online store a small food brand can run without a developer",
      category: "Online Store",
      role: "Design and full-stack build (personal project)",
      timeframe: "Dec 2026",
      tagline:
        "A full online shop and admin site for a fictional Indian food brand, built to show what I would deliver to a real direct-to-consumer brand.",
      disclaimer:
        "Personal demo project: a fictional brand with simulated payments. Nothing is sold and no messages are sent.",
      problem:
        "A small direct-to-consumer food brand needs its own online shop, and its team needs to run it day to day (products, prices, orders, discount codes) without calling a developer.",
      solution:
        "Shoppers get a complete store, from browsing to tracking an order. The team gets a private admin site where product and price changes go live without a deploy. Prices, totals and stock are always decided on the server.",
      impact: [
        "Shoppers can browse, search, filter, build a gift box, apply discount codes and check out with simulated UPI, card, netbanking or cash on delivery.",
        "The team manages products, photos, orders, discount codes and settings from an admin site, with no deploy needed.",
        "Real-database tests cover two shoppers racing for the last jar, and prices that ignore edits made in the browser.",
      ],
      stack: ["Next.js", "React", "TypeScript", "Postgres", "Supabase", "Tailwind CSS", "Vitest", "Vercel"],
      architectureNodes: [
        { step: "1. Store pages", detail: "Catalogue pages read the database on each request, so admin changes show straight away" },
        { step: "2. Cart and checkout", detail: "The browser sends only a size and a quantity; the server works out prices, discount and delivery" },
        { step: "3. Order transaction", detail: "One transaction locks the stock rows, reprices, checks stock and places the order, or fails as a whole" },
        { step: "4. Admin site", detail: "Every page and action re-checks the owner or admin role on the server" },
      ],
      sections: [
        {
          id: "shopper",
          title: "What a shopper can do",
          paragraphs: ["The whole journey works on phones and laptops:"],
          bullets: [
            "Browse, search and filter by category, spice level and price.",
            "Create an account and use the cart, a build-your-own gift box and discount codes.",
            "Check the delivery date for their PIN code.",
            "Check out with simulated UPI, card, netbanking or cash on delivery, and see what a declined payment looks like.",
            "Track an order, find one again, or cancel it while it is still being placed.",
          ],
        },
        {
          id: "team",
          title: "What the team can do",
          paragraphs: ["A private admin site with owner and admin roles lets the team:"],
          bullets: [
            "Manage products with photo upload and categories. Changes go live without a deploy.",
            "Manage orders and their status changes, and discount codes.",
            "Manage the team and the store settings (owner only).",
            "Press Restore original store to put the sample shop back as it was.",
          ],
        },
        {
          id: "built",
          title: "How it is built",
          paragraphs: [
            "Next.js on Vercel and Postgres on Supabase (Mumbai). Tests run against a real database, including two shoppers racing for the last jar and prices that ignore edits made in the browser.",
            "Card details and UPI IDs are never stored. Analytics are privacy-safe and carry no personal data. A daily job keeps the free database awake.",
          ],
        },
        {
          id: "real-client",
          title: "What this demo is, and is not",
          paragraphs: [
            "The brand, products, prices and orders are all fictional. Payment is simulated, no messages are sent, and search engines are blocked. A real brand would get its own copy with a real payment provider.",
          ],
        },
      ],
      screenshots: [
        { src: "/case-studies/kairi-lane-store-demo/home-desktop.webp", alt: "Kairi Lane home page on a desktop screen: a demo-store banner, the shop navigation, and a hero photo of a raw green mango with the headline Picked green, for pickles worth the wait.", width: 1440, height: 900 },
        { src: "/case-studies/kairi-lane-store-demo/product-desktop.webp", alt: "Raw Mango Pickle product page with a jar illustration, pack sizes of 300 g, 500 g and 1 kg with prices, a quantity stepper, an Add to cart button and a PIN code delivery date check.", width: 1440, height: 900 },
        { src: "/case-studies/kairi-lane-store-demo/gift-box-desktop.webp", alt: "Build a gift box page with a choice of a box of 3 or 4 jars, a list of pickles to pick from, and a panel showing the box with empty slots to fill.", width: 1440, height: 900 },
      ],
      links: [
        { label: "Try the live demo", href: "https://store.abhishekrana.dev", event: "demo_link_clicked" },
        { label: "View code on GitHub", href: "https://github.com/rana-abhishek/d2c-store", event: "demo_code_clicked" },
      ],
    },
    {
      id: "tata-1mg-sse-notifications",
      title: "Real-Time Order & Warehouse Alerting (SSE + Redis)",
      group: "work",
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
      group: "work",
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
      group: "work",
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
      group: "work",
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
