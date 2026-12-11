/**
 * All page copy lives here so it can be edited without touching layout code.
 * Source: Projects.txt and linked_in.txt.
 */

export const site = {
  name: "Nithishkumar & Narendiran",
  shortName: "N/N",
  role: "AI automation engineers",
  copyrightYear: 2026,
  title: "Nithishkumar & Narendiran: websites, apps and AI automation",
  description:
    "Two AI automation engineers building websites, web apps and mobile apps, and automating repetitive work with Claude Code, Codex, n8n and Make.",
};

/** Node kinds double as the colour legend used across the page. */
export type NodeKind = "trigger" | "ai" | "action" | "data";

export const team = [
  {
    name: "Nithishkumar",
    role: "AI Automation Engineer",
    photo: "/team/nithishkumar.jpeg",
    linkedin: "https://www.linkedin.com/in/nithishkumar-m-a89446300",
    photoFit: "portrait" as const,
  },
  {
    name: "Narendiran",
    role: "AI Automation Engineer",
    photo: "/team/narendiran.png",
    linkedin: "https://www.linkedin.com/in/narendran-karthikeyan-95862423b",
    photoFit: "badge" as const,
  },
];

export const teamTools = ["Claude Code", "Codex", "n8n", "Make"];

export type Project = {
  id: string;
  name: string;
  kind: "App" | "Automation";
  nodeKind: NodeKind;
  summary: string;
  link?: { href: string; label: string };
  facts?: { value: string; label: string }[];
  features: string[];
};

export const projects: Project[] = [
  {
    id: "agentzpro",
    name: "AgentzPro CRM",
    kind: "App",
    nodeKind: "data",
    summary:
      "A lead management SaaS for sales teams that many companies use at once. It collects leads from ads and property portals automatically, adds a lead score as each one comes in, and helps teams follow up on time, with every company's data kept fully separate.",
    link: { href: "https://crm.agentzpro.com", label: "crm.agentzpro.com" },
    facts: [
      { value: "7", label: "real-estate portals connected" },
      { value: "~200", label: "automated test files" },
      { value: "14-day", label: "free trial with Razorpay billing" },
    ],
    features: [
      "Leads arrive automatically from Facebook and Instagram Lead Ads, Google Ads and a custom webhook",
      "Connected to 99acres, MagicBricks, Housing.com, NoBroker, Sulekha, OLX Home and RoofandFloor",
      "AI lead scoring labels every new lead Hot, Warm or Cold",
      "Telecallers add call-in leads by hand and record where each one came from",
      "Leads from each ad go straight to the chosen team member",
      "Follow-up tasks with due dates, repeats, reminders and browser push notifications",
      "Dashboard of leads by status, label and source, with PDF and CSV export",
      "Invite teammates by email, assign roles, and block or enable access",
      "New leads appear live, without refreshing the page",
      "Email OTP login",
    ],
  },
  {
    id: "social-autopost",
    name: "Daily social media auto-posting",
    kind: "Automation",
    nodeKind: "ai",
    summary:
      "Every day at 9:00, Claude Code creates the content and repurposes it for each platform, Blotato generates the video, and the posts go out to Facebook, Instagram, YouTube and X (Twitter). Nobody has to touch it.",
    features: [
      "Runs on a schedule every morning at 9:00",
      "Claude Code writes the post and adapts it per platform",
      "Blotato generates the video",
      "Publishes to Facebook, Instagram, YouTube and X (Twitter)",
    ],
  },
  {
    id: "ai-digital-tamizha",
    name: "Team task-management platform for AI Digital Tamizha",
    kind: "App",
    nodeKind: "data",
    summary:
      "An internal platform that runs the company's day: an approval-gated task board, daily routines and check-ins, attendance and team analytics, with some fun on top.",
    features: [
      "Approval-gated task board",
      "Daily routines and check-ins",
      "Attendance and team analytics",
      "AI assistant that speaks English, Tamil and Tanglish",
      "Android push notifications",
      "MCP connector for Claude",
      "A mascot, daily games, quotes and dev news",
    ],
  },
];

export type ServiceGroup = {
  name: string;
  nodeKind: NodeKind;
  services: { label: string; description: string }[];
};

/** Labels match PROJECT_TYPES in lib/inquiry.ts, which feeds the form dropdown. */
export const serviceGroups: ServiceGroup[] = [
  {
    name: "Websites",
    nodeKind: "action",
    services: [
      { label: "Sales landing page", description: "One focused page that turns visitors into enquiries." },
      { label: "Product page", description: "Shows what your product does and answers what buyers ask." },
      {
        label: "Business portfolio website",
        description: "A site for your business, your work and how to reach you.",
      },
      { label: "3D website", description: "Interactive 3D scenes for brands and products that need to stand out." },
    ],
  },
  {
    name: "Apps",
    nodeKind: "data",
    services: [
      { label: "App development", description: "Web and mobile apps with logins, dashboards and your own data." },
      {
        label: "Multi-tenant website",
        description: "One platform many companies use, each with its own separate data, like AgentzPro CRM.",
      },
    ],
  },
  {
    name: "Automation",
    nodeKind: "ai",
    services: [
      {
        label: "Automation with Claude, Claude Code, Cowork and Codex",
        description: "AI that writes, sorts, replies and reports for you, on a schedule.",
      },
      {
        label: "Automation with n8n and Make",
        description: "Connect the tools you already use so data moves without copy-paste.",
      },
    ],
  },
];
