import {
  ClipboardList, SquareTerminal, UserSearch, Rocket,
  UserPlus, MessageSquare, Database, Unlink, RefreshCw, Brain,
} from "lucide-react";

export const navLinks = [
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

export const problems = [
  { tag: "Broken Thread", icon: Unlink, rose: true, channel: "#engineering-sync",
    q: "“Wait, what did we decide about the auth flow last Thursday?”",
    a: "“I don't have access to your previous private team discussions. Could you paste the system specs again?”" },
  { tag: "Redundant Prompting", icon: RefreshCw, rose: false, channel: "#marketing-launch",
    q: "“Starting from scratch on launch copy again…”",
    a: "“Please outline your brand voice, target ICP, product features, and key differentiators.”" },
  { tag: "Context Amnesia", icon: Brain, rose: true, channel: "#product-spec",
    q: "“Why did we rule out Stripe Connect in the first place?”",
    a: "“Here are 8 standard reasons companies might avoid payment gateways…”" },
];

export const streams = [
  { n: "01", channel: "#product-spec", icon: ClipboardList, body: "User requirements, target metrics & feature trade-offs." },
  { n: "02", channel: "#api-design", icon: SquareTerminal, body: "Schema contracts, auth tokens & endpoint conventions." },
  { n: "03", channel: "#user-research", icon: UserSearch, body: "Customer quotes, usability friction & friction logs." },
  { n: "04", channel: "#launch-plan", icon: Rocket, body: "Release schedule, positioning narrative & milestones." },
];

export const steps = [
  { n: "01", icon: UserPlus, title: "Bring your team together", body: "Create your Huddle and bring your collaborators into one shared space in seconds." },
  { n: "02", icon: MessageSquare, title: "Start a conversation", body: "Discuss ideas, ask questions, solve problems, and work through complex plans with AI." },
  { n: "03", icon: Database, title: "Build shared memory", body: "Your team's conversations contribute to a common context that carries across discussions automatically." },
  { n: "04", icon: Rocket, title: "Keep building", body: "Pick up where your team left off. No unnecessary backtracking. No starting over." },
];

export const useCases = [
  { tag: "Founding teams", title: "Startups", link: "Explore startup patterns",
    body: "Keep the thinking behind your business connected as your team grows and strategies evolve." },
  { tag: "Discovery & specs", title: "Product teams", link: "Explore product workflows",
    body: "Carry product discussions, customer research, and critical scope decisions across every conversation." },
  { tag: "Systems & code", title: "Engineering teams", link: "Explore engineering sync",
    body: "Keep technical discussions and the reasoning behind architecture and code changes connected." },
  { tag: "Studios & brand", title: "Creative teams", link: "Explore creative spaces",
    body: "Build on brainstorms, explore novel ideas, and keep continuous creative direction in context." },
];

export const plans = [
  { name: "Free", tier: "Starter", title: "A place to start together.",
    blurb: "Everything you need to bring your team into Huddle.", lead: null, featured: false,
    features: ["3 member seats", "Small token window", "2 projects", "Connect up to 10 everyday tools", "Limited MCP calls", "Make calls with Talon"] },
  { name: "Pro", tier: "Scaling", title: "More room to think and build.",
    blurb: "For growing teams that need more capacity and flexibility.", lead: "Everything in Free, plus:", featured: true,
    features: ["6 member seats", "Larger token window", "10 projects", "Unlimited tool connections", "Unlimited MCP calls", "Make calls with Talon or GPT-6 Luna"] },
  { name: "Teams", tier: "Organization", title: "Built for teams thinking bigger.",
    blurb: "More capacity, more connections, and access to more intelligence.", lead: null, featured: false,
    features: ["12 member seats", "Unlimited projects", "Largest token window", "Unlimited tool connections", "Unlimited MCP calls", "Access to Talon and GPT-6 Luna"] },
];

export const footerCols = {
  Product: ["Shared Memory", "Team Workspaces", "Context Engine", "Enterprise SLA"],
  Company: ["About Huddle", "Manifesto", "Careers", "Research Lab"],
  Resources: ["Documentation", "Integrations", "Changelog", "Security Whitepaper"],
  Legal: ["Privacy Policy", "Terms of Service", "Data Processing", "Subprocessors"],
};