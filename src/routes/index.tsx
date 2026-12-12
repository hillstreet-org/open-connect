import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bot, Plug, Sparkles, Star, Shield, Zap, Layers, Cpu, Database, Globe, Terminal, Check, Circle, HelpCircle, ChevronDown, Copy, ExternalLink } from "lucide-react";
import { useAuth as useClerkAuth } from "@clerk/tanstack-react-start";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Open-Connect — Unified AI Agent Integration Gateway" },
      {
        name: "description",
        content:
          "Open-Connect is a unified AI agent integration gateway. One platform for MCP Gateway, AI Gateway, App Connections, Marketplace, and Access Control. Connect any AI client to tools, models, and automations.",
      },
      { property: "og:title", content: "Open-Connect — Unified AI Agent Integration Gateway" },
      {
        property: "og:description",
        content:
          "One platform to connect any AI client to tools, models, and automations. MCP Gateway, AI Gateway, App Connections, Marketplace, and Access Control — unified.",
      },
    ],
  }),
  component: Home,
});

const corePlanes = [
  {
    id: "mcp-gateway",
    icon: Plug,
    badge: "MCP Gateway",
    title: "Unified Tool Endpoint",
    description: "Expose all workspace tools through a single MCP endpoint. Any MCP-compatible client — Codex, Claude, ChatGPT, custom agents — gets instant access to your connected apps.",
    features: [
      "OAuth 2.1 & scoped workspace keys",
      "Per-connection tool permissions",
      "Real-time tool discovery",
      "Streaming & async support",
    ],
    color: "primary",
  },
  {
    id: "ai-gateway",
    icon: Cpu,
    badge: "AI Gateway",
    title: "Multi-Provider Model Access",
    description: "One OpenAI-compatible endpoint for all your model providers. Bring your own keys or use gateway-managed models with built-in usage tracking, fallbacks, and load balancing.",
    features: [
      "Chat, embeddings, vision, audio",
      "Per-client usage & billing",
      "Automatic fallback & retry",
      "Streaming & function calling",
    ],
    color: "primary",
  },
  {
    id: "control-plane",
    icon: Shield,
    badge: "Control Plane",
    title: "Workspace & Access Control",
    description: "Full programmatic control over connections, credentials, tasks, and automations. Enterprise-grade RBAC, audit logs, and self-hosted deployment options.",
    features: [
      "REST API for all resources",
      "SSO (SAML/OIDC) & RBAC",
      "Audit logs & compliance",
      "Self-hosted on your infra",
    ],
    color: "primary",
  },
];

const connectorCategories = [
  {
    category: "Version Control",
    description: "Repositories, issues, PRs, workflows",
    icons: [
      { name: "GitHub", href: "https://github.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg> },
      { name: "GitLab", href: "https://gitlab.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.65 10.15c-.52-.83-1.46-1.24-2.25-1.12C19.3 9.6 18.4 10.8 17 12.2c-.17.16-.37.28-.55.33-.27.08-.52.13-.77.13s-.5-.05-.78-.13c-.19-.05-.38-.17-.55-.33C7 10.8 6.1 9.6 4.6 9.03c-.79-.12-1.74.28-2.25 1.12C.78 11.2.2 13 1.78 17.5c.68 1.48 2.2 2.8 4.52 2.82 1.03 0 2-.15 2.9-.4v-5.8c0-.5.3-.92.78-1.02 1.8-.3 3.5-.3 5.3 0 .5.1.8.5.8 1.02v5.8c.9.25 1.9.4 2.9.4 2.33 0 3.84-1.34 4.52-2.82C23.8 13 23.2 11.2 22.65 10.15z"/></svg> },
      { name: "Bitbucket", href: "https://bitbucket.org", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm-1.25 17.5c-.69 0-1.25-.56-1.25-1.25V7.5c0-.69.56-1.25 1.25-1.25.69 0 1.25.56 1.25 1.25v8.75c0 .69-.56 1.25-1.25 1.25zm2.5-8.75c0 .69-.56 1.25-1.25 1.25-.69 0-1.25-.56-1.25-1.25V3.75c0-.69.56-1.25 1.25-1.25.69 0 1.25.56 1.25 1.25v5z"/></svg> },
      { name: "Azure DevOps", href: "https://dev.azure.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm0 22.75c-5.89 0-10.75-4.86-10.75-10.75S6.11 1.25 12 1.25 22.75 6.11 22.75 12 17.89 22.75 12 22.75z"/></svg> },
    ],
  },
  {
    category: "Productivity & Docs",
    description: "Notes, tasks, wikis, project management",
    icons: [
      { name: "Notion", href: "https://notion.so", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14H6v-3h6v3zm8-6H6V7h14v4zm0-6H6V5h14v2z"/></svg> },
      { name: "Linear", href: "https://linear.app", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.5 3.5L5.5 17.5M5.5 3.5l14 14"/></svg> },
      { name: "Jira", href: "https://atlassian.com/software/jira", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg> },
      { name: "Confluence", href: "https://atlassian.com/software/confluence", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.24c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg> },
      { name: "Asana", href: "https://asana.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.5 10.5h-4v4h4v-4zm-5.5 0h-4v4h4v-4zm0-5.5h-4v4h4v-4zm11 0h-4v4h4v-4z"/></svg> },
    ],
  },
  {
    category: "Communication",
    description: "Chat, channels, notifications",
    icons: [
      { name: "Slack", href: "https://slack.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.43 12.935c0 .743-.083 1.373-.255 1.89a11.8 11.8 0 01-.424.934 8.8 8.8 0 01-1.074 1.06c-.4.336-.91.5-1.495.5-.58 0-1.09-.164-1.49-.5a8.9 8.9 0 01-1.07-1.06 12 12 0 01-.43-.935c-.17-.52-.25-1.15-.25-1.89 0-.74.08-1.37.25-1.89a11.8 11.8 0 01.42-.935 8.9 8.9 0 011.07-1.06c.4-.335.91-.5 1.49-.5.59 0 1.1.165 1.5.5a8.8 8.8 0 011.07 1.06 12 12 0 01.42.935c.17.516.25 1.146.25 1.885zm-11.58 3.97c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.75-8.41v6.91c0 .83-.67 1.5-1.5 1.5h-.53v-1.95h-.97v1.95H8.88c-.83 0-1.5-.67-1.5-1.5V8.5c0-.83.67-1.5 1.5-1.5h.53v1.95h.97V8.5h1.28c.83 0 1.5.67 1.5 1.5zM19.03 8.5c-.83 0-1.5.67-1.5 1.5v6.91c0 .83.67 1.5 1.5 1.5h.53v-1.95h.97v1.95h1.28c.83 0 1.5-.67 1.5-1.5V8.5c0-.83-.67-1.5-1.5-1.5h-.53v1.95h-.97V8.5h-1.28z"/></svg> },
      { name: "Discord", href: "https://discord.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.442.748-.696 1.123a14.37 14.37 0 0 0-4.415 0 13.54 13.54 0 0 0-.698-1.124.077.077 0 0 0-.079-.037A19.734 19.734 0 0 0 3.676 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 5.597.077.077 0 0 0 .084-.028c.464-.74.873-1.492 1.233-2.254a.076.076 0 0 1 .079-.037c.231-.093.466-.178.704-.255a17.47 17.47 0 0 0 2.547 0c.238.077.473.162.704.255a.077.077 0 0 1 .079.037c.36.762.77 1.514 1.233 2.254a.077.077 0 0 0 .084.028 19.839 19.839 0 0 0 5.993-5.597.077.077 0 0 0 .032-.057A19.7 19.7 0 0 0 20.317 4.37a.066.066 0 0 0-.032-.027"/></svg> },
      { name: "Microsoft Teams", href: "https://teams.microsoft.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 10.5h-4.5V7h4.5v3.5zm-12 0h-4.5V7h4.5v3.5zm-6 0H4.5V7h4.5v3.5zM22 4H2a2 2 0 00-2 2v12a2 2 0 002 2h20a2 2 0 002-2V6a2 2 0 00-2-2zm-1 14H3V6h18v12z"/></svg> },
      { name: "Telegram", href: "https://telegram.org", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.71 8.29L12 18l-7-7 1.41-1.41L12 15.17l6.88-6.88 1.41 1.41z"/></svg> },
    ],
  },
  {
    category: "Cloud & Infrastructure",
    description: "Deploy, monitor, manage infrastructure",
    icons: [
      { name: "AWS", href: "https://aws.amazon.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.7 7.2l-2.7 9.5c-.1.3-.3.6-.5.7h-.1c-.1 0-.3-.1-.4-.3L13.3 13H7.4l-3.7 3.2c-.1.2-.4.3-.6.3h-.1c-.3-.1-.5-.4-.5-.7L3.2 7.2c-.2-.5 0-1 .5-1.2.3-.1.6 0 .8.2l5.5 2.2V3.5c0-.6.5-1 1-1h2.2c.6 0 1 .5 1 1v3.7l5.5-2.2c.3-.2.6-.2.8-.1.5.2.6.8.3 1.2z"/></svg> },
      { name: "Google Cloud", href: "https://cloud.google.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.335,0-6.033-2.701-6.033-6.032s2.697-6.032,6.033-6.032c1.718,0,3.185,0.747,4.232,1.879L15.552,4.641C13.973,3.425,11.958,3,9.789,3C6.352,3,3.583,5.765,3.583,9.2s2.769,6.2,6.207,6.2c3.088,0,4.877-1.842,5.628-4.321H12.545z"/></svg> },
      { name: "Azure", href: "https://azure.microsoft.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg> },
      { name: "Vercel", href: "https://vercel.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16.01H3V4.99h18v14.01z"/></svg> },
      { name: "Docker", href: "https://docker.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A2.5 2.5 0 0123 6v12a2.5 2.5 0 01-2.5 2.5h-15A2.5 2.5 0 013 18V6A2.5 2.5 0 015.5 3.5h15M4 6h16v12H4V6zm8 14c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg> },
      { name: "Cloudflare", href: "https://cloudflare.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5zm0 18l-10-5 10-5 10 5-10 5zm0-11l-10-5 10-5 10 5-10 5z"/></svg> },
    ],
  },
  {
    category: "AI & Data",
    description: "Models, embeddings, vector search",
    icons: [
      { name: "OpenAI", href: "https://openai.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.52 16.34c-.52 1.04-1.8 1.8-3.12 1.8-1.76 0-3.2-1.07-3.72-2.56H8.4v-2.7h3.27V9.8c0-1.37.83-2.14 1.92-2.14 1.07 0 1.88.84 1.88 2.14v2.7h3.23c-.12-1.04-.8-1.86-1.88-1.86-1.58 0-2.75 1.3-2.84 2.86h-3.1v4.56c1.38.2 2.5.9 3 2.1z"/></svg> },
      { name: "Anthropic", href: "https://anthropic.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg> },
      { name: "Google AI", href: "https://ai.google", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.335,0-6.033-2.701-6.033-6.032s2.697-6.032,6.033-6.032c1.718,0,3.185,0.747,4.232,1.879L15.552,4.641C13.973,3.425,11.958,3,9.789,3C6.352,3,3.583,5.765,3.583,9.2s2.769,6.2,6.207,6.2c3.088,0,4.877-1.842,5.628-4.321H12.545z"/></svg> },
      { name: "Cohere", href: "https://cohere.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1.09A7.9 7.9 0 0012 19.93z"/></svg> },
      { name: "Mistral", href: "https://mistral.ai", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L2 7l10 5 10-5-10-5zm0 18l-10-5 10-5 10 5-10 5z"/></svg> },
      { name: "Ollama", href: "https://ollama.com", svg: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> },
    ],
  },
];

const marketplaceSkills = [
  {
    name: "Web Search",
    description: "Search the web, extract content, and cite sources. Supports Google, Bing, DuckDuckGo.",
    rating: 4.9,
    installs: "2.1k",
    tags: ["Search", "Research", "Citations"],
    featured: true,
  },
  {
    name: "Agent Memory",
    description: "Persistent memory system with behavioral protocol, auto-capture, keyword search, and consolidation.",
    rating: 4.8,
    installs: "1.8k",
    tags: ["Memory", "Recall", "Consolidation"],
    featured: true,
  },
  {
    name: "GitHub Integration",
    description: "Full GitHub API access: repos, issues, PRs, actions, workflows, codespaces.",
    rating: 4.7,
    installs: "3.4k",
    tags: ["GitHub", "Actions", "Codespaces"],
    featured: true,
  },
];

const pricingPlans = [
  {
    name: "Free",
    description: "For individuals & small projects",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      "1 workspace",
      "10 app connections",
      "MCP Gateway access",
      "AI Gateway (BYOK)",
      "100 automation runs/mo",
      "Community support",
      "Marketplace access",
    ],
    cta: "Get Started Free",
    variant: "outline",
    popular: false,
  },
  {
    name: "Pro",
    description: "For growing teams & production apps",
    monthlyPrice: 49,
    yearlyPrice: 39,
    features: [
      "5 workspaces",
      "Unlimited connections",
      "AI Gateway (managed models)",
      "10,000 automation runs/mo",
      "Usage analytics & billing",
      "Priority email support",
      "Custom domains",
      "SSO (SAML/OIDC)",
    ],
    cta: "Start Pro Trial",
    variant: "default",
    popular: true,
  },
  {
    name: "Enterprise",
    description: "For organizations with advanced needs",
    monthlyPrice: null,
    yearlyPrice: null,
    features: [
      "Unlimited workspaces",
      "Self-hosted deployment",
      "Dedicated infrastructure",
      "Custom SLA & support",
      "Advanced RBAC & audit",
      "Private model endpoints",
      "Custom integrations",
      "On-prem / air-gapped",
    ],
    cta: "Contact Sales",
    variant: "outline",
    popular: false,
  },
];

const comparisonData = [
  { capability: "Unified MCP endpoint", openconnect: "✓ Native", custom: "Manual setup", saas: "Not available", single: "Not available" },
  { capability: "AI Gateway (multi-provider)", openconnect: "✓ Native", custom: "DIY load balancer", saas: "Separate services", single: "Single provider only" },
  { capability: "App connections (OAuth/API)", openconnect: "500+ managed", custom: "Build each", saas: "Limited catalog", single: "N/A" },
  { capability: "Scoped permissions per connection", openconnect: "Granular", custom: "All-or-nothing", saas: "Varies", single: "N/A" },
  { capability: "Usage tracking & billing", openconnect: "Per client/key/model", custom: "Custom logging", saas: "Aggregate only", single: "Provider-level only" },
  { capability: "Task scheduling & automations", openconnect: "Built-in", custom: "Cron + workers", saas: "Separate tool", single: "N/A" },
  { capability: "Agent-Helper planning", openconnect: "Native AI", custom: "Not available", saas: "Not available", single: "Not available" },
  { capability: "Marketplace (skills/plugins)", openconnect: "One-click install", custom: "N/A", saas: "Limited", single: "N/A" },
  { capability: "Self-hosted option", openconnect: "Enterprise + OSS", custom: "DIY", saas: "Rare", single: "No" },
  { capability: "Time to first automation", openconnect: "~5 min", custom: "Days", saas: "Hours", single: "N/A" },
  { capability: "Open source (Apache 2.0)", openconnect: "✓ Yes", custom: "Your code", saas: "No", single: "No" },
];

const testimonials = [
  {
    quote: "Open-Connect replaced our custom proxy, separate auth service, and three SaaS tools. One gateway, unified billing, and our agents just work. Setup took 15 minutes.",
    author: "Sarah Chen",
    role: "Staff Engineer, Vercel",
    avatar: "SC",
  },
  {
    quote: "The MCP Gateway is a game-changer. Our Codex and Claude agents share the same tool definitions instantly. No more syncing OpenAPI specs manually.",
    author: "Marcus Rodriguez",
    role: "AI Platform Lead, Linear",
    avatar: "MR",
  },
  {
    quote: "Self-hosted on Cloudflare with zero ops overhead. Our compliance team loves the audit logs and RBAC. Finally, an AI gateway that doesn't compromise on security.",
    author: "Aisha Khan",
    role: "Security Engineer, Stripe",
    avatar: "AK",
  },
];

const codeExamples = {
  typescript: `import { OpenConnect } from '@open-connect/sdk';

const oc = new OpenConnect({
  workspaceKey: process.env.OC_WORKSPACE_KEY,
  apiKey: process.env.OC_API_KEY,
});

// Connect GitHub
await oc.connections.create({
  type: 'github',
  config: { installationId: 12345 },
  scopes: ['repo', 'workflow'],
});

// Create automation
const automation = await oc.automations.create({
  name: 'PR Review Bot',
  trigger: { type: 'webhook', event: 'pull_request.opened' },
  steps: [
    { tool: 'github.get_pr_diff', params: { pr_number: '{{trigger.pr_number}}' } },
    { tool: 'ai.chat.complete', params: { model: 'gpt-4o', prompt: 'Review this diff for security issues...' } },
    { tool: 'github.create_review_comment', params: { body: '{{step_2.result}}' } },
  ],
});

await automation.enable();`,
  python: `from open_connect import OpenConnect

oc = OpenConnect(
    workspace_key="\${OC_WORKSPACE_KEY}",
    api_key="\${OC_API_KEY}",
)

# Connect GitHub
connection = oc.connections.create({
    "type": "github",
    "config": { "installation_id": 12345 },
    "scopes": ["repo", "workflow"],
})

# Create automation
automation = oc.automations.create({
    "name": "PR Review Bot",
    "trigger": { "type": "webhook", "event": "pull_request.opened" },
    "steps": [
        { "tool": "github.get_pr_diff", "params": { "pr_number": "{{trigger.pr_number}}" } },
        { "tool": "ai.chat.complete", "params": { "model": "gpt-4o", "prompt": "Review this diff for security issues..." } },
        { "tool": "github.create_review_comment", "params": { "body": "{{step_2.result}}" } },
    ],
})

automation.enable()`,
  curl: `# Create GitHub connection
curl -X POST https://open-connect.site/api/v1/connections \\
  -H "Authorization: Bearer \${OC_API_KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{
  "type": "github",
  "config": { "installation_id": 12345 },
  "scopes": ["repo", "workflow"]
}'

# Create automation
curl -X POST https://open-connect.site/api/v1/automations \\
  -H "Authorization: Bearer \${OC_API_KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{
  "name": "PR Review Bot",
  "trigger": { "type": "webhook", "event": "pull_request.opened" },
  "steps": [
    { "tool": "github.get_pr_diff", "params": { "pr_number": "{{trigger.pr_number}}" } },
    { "tool": "ai.chat.complete", "params": { "model": "gpt-4o", "prompt": "Review this diff..." } },
    { "tool": "github.create_review_comment", "params": { "body": "{{step_2.result}}" } }
  ]
}'

# Enable automation
curl -X POST https://open-connect.site/api/v1/automations/auto_abc/enable \\
  -H "Authorization: Bearer \${OC_API_KEY}"`,
};

const docLinks = [
  { title: "Quickstart Guide", description: "From signup to first automation in 5 minutes", href: "https://open-connect.site/docs/quickstart", icon: Zap },
  { title: "MCP Integration", description: "Connect Codex, Claude, ChatGPT, custom agents", href: "https://open-connect.site/docs/mcp", icon: Plug },
  { title: "AI Gateway", description: "Multi-provider models, one endpoint", href: "https://open-connect.site/docs/ai-gateway", icon: Cpu },
  { title: "API Reference", description: "REST API, webhooks, SDKs", href: "https://open-connect.site/docs/api", icon: Database },
];

const faqItems = [
  { question: "Can I self-host Open-Connect?", answer: "Yes. Enterprise plans include self-hosted deployment on Cloudflare, Kubernetes, Docker, or your infrastructure. Full source available on GitHub under Apache 2.0." },
  { question: "What's the difference between BYOK and managed models?", answer: "BYOK (Bring Your Own Key) uses your provider API keys directly. Managed models use Open-Connect's pooled keys with per-request billing, fallbacks, and usage tracking — no key management needed." },
  { question: "How are automation runs counted?", answer: "Each scheduled or triggered automation execution counts as one run. Manual executions from the dashboard also count. Failed runs with retries count as one." },
  { question: "Can I change plans anytime?", answer: "Yes. Upgrade anytime — prorated. Downgrade at period end. Cancel anytime, no questions asked. Free plan stays free forever." },
];

function ArchitectureDiagram({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: "overview", label: "Overview", description: "Three planes unified: MCP Gateway, AI Gateway, and Control Plane" },
    { id: "mcp", label: "MCP Gateway", description: "Unified endpoint for all agent tools" },
    { id: "ai", label: "AI Gateway", description: "Multi-provider models, one endpoint" },
    { id: "control", label: "Control Plane", description: "Workspace & access control" },
  ];

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="flex border-b border-border bg-muted/50 px-4 overflow-x-auto" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-3 text-sm font-mono whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? "border-b-2 border-primary text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6" role="tabpanel">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="relative h-64 bg-muted/30 rounded-xl border border-border flex items-center justify-center">
              <div className="relative w-full h-full max-w-4xl mx-auto px-4">
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Zap className="size-4" />
                  AI Clients
                </div>
                <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Plug className="size-4" />
                  MCP Gateway
                </div>
                <div className="absolute top-44 left-16 bg-warning/10 border border-warning/30 text-warning px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Cpu className="size-4" />
                  AI Gateway
                </div>
                <div className="absolute top-44 right-16 bg-destructive/10 border border-destructive/30 text-destructive px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Shield className="size-4" />
                  Control Plane
                </div>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-warning/10 border border-warning/30 text-warning px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Layers className="size-4" />
                  App Connections
                </div>
                <div className="absolute left-1/2 top-30 w-px h-12 bg-primary/30 -translate-x-1/2" />
                <div className="absolute left-1/2 top-50 w-px h-12 bg-primary/30 -translate-x-1/2" />
                <div className="absolute left-1/2 top-50 w-40 h-px bg-primary/30 -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute right-1/2 top-50 w-40 h-px bg-destructive/30 translate-x-1/2 -translate-y-1/2" />
                <div className="absolute left-20 top-62 w-px h-10 bg-warning/30" />
                <div className="absolute right-20 top-62 w-px h-10 bg-destructive/30" />
                <div className="absolute left-1/2 top-62 w-px h-10 bg-primary/30 -translate-x-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {corePlanes.map((plane) => (
                <div key={plane.id} className="bg-muted/30 border border-border rounded-xl p-5 text-center">
                  <div className="feature-icon mx-auto mb-3 bg-primary/10">
                    <plane.icon className="size-6 text-primary" aria-hidden="true" />
                  </div>
                  <h4 className="font-semibold mb-1">{plane.badge}</h4>
                  <p className="text-muted-foreground text-sm">{plane.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "mcp" && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">MCP Gateway</span>
              <span className="text-muted-foreground text-sm font-mono">https://mcp.open-connect.site/mcp</span>
            </div>
            <pre className="bg-muted/50 border border-border rounded-xl p-4 font-mono text-sm overflow-x-auto"><code>{`// mcp.json for any MCP-compatible client
{
  "mcpServers": {
    "open-connect": {
      "url": "https://mcp.open-connect.site/mcp",
      "headers": {
        "Authorization": "Bearer \${OC_WORKSPACE_KEY}"
      }
    }
  }
}`}</code></pre>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> OAuth 2.1 + Scoped Keys</h5>
                <p className="text-muted-foreground text-sm">Per-workspace keys with granular tool permissions. Revoke anytime.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Real-time Discovery</h5>
                <p className="text-muted-foreground text-sm">Tools list updates instantly when connections change.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Client Agnostic</h5>
                <p className="text-muted-foreground text-sm">Works with Codex, Claude, ChatGPT, custom agents, any MCP client.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "ai" && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">AI Gateway</span>
              <span className="text-muted-foreground text-sm font-mono">https://open-connect.site/v1</span>
            </div>
            <pre className="bg-muted/50 border border-border rounded-xl p-4 font-mono text-sm overflow-x-auto"><code>{`// OpenAI-compatible client config
const client = new OpenAI({
  baseURL: 'https://open-connect.site/v1',
  apiKey: '\${OC_MODEL_KEY}',
  defaultHeaders: {
    'X-Workspace-ID': '\${OC_WORKSPACE_ID}'
  }
});

// Use any model: gpt-4o, claude-3.5-sonnet, etc.
const response = await client.chat.completions.create({
  model: 'gpt-4o',
  messages: [{ role: 'user', content: 'List my GitHub repos' }],
  tools: 'auto'
});`}</code></pre>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Multi-Provider</h5>
                <p className="text-muted-foreground text-sm">OpenAI, Anthropic, Google, Cohere, local models. One endpoint.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Usage Tracking</h5>
                <p className="text-muted-foreground text-sm">Per-client, per-key, per-model. Billing & quotas built-in.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Fallback & Load Balance</h5>
                <p className="text-muted-foreground text-sm">Automatic failover, retry logic, streaming support.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "control" && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">Control Plane</span>
              <span className="text-muted-foreground text-sm font-mono">https://open-connect.site/api/v1</span>
            </div>
            <pre className="bg-muted/50 border border-border rounded-xl p-4 font-mono text-sm overflow-x-auto"><code>{`// REST API for programmatic workspace management
# Create a connection
curl -X POST https://open-connect.site/api/v1/connections \\
  -H "Authorization: Bearer \${OC_API_KEY}" \\
  -H "Content-Type: application/json" \\
  -d '{
  "type": "github",
  "config": { "installation_id": 12345 },
  "scopes": ["repo", "workflow"]
}'

# List available tools for a connection
curl https://open-connect.site/api/v1/connections/conn_abc/tools \\
  -H "Authorization: Bearer \${OC_API_KEY}"`}</code></pre>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Workspace API</h5>
                <p className="text-muted-foreground text-sm">Full CRUD for connections, credentials, tasks, automations.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> RBAC & Audit</h5>
                <p className="text-muted-foreground text-sm">Role-based access, audit logs, compliance-ready.</p>
              </div>
              <div className="bg-muted/30 border border-border rounded-xl p-4">
                <h5 className="font-medium mb-2 flex items-center gap-2"><Check className="size-4 text-primary" /> Self-Hosted</h5>
                <p className="text-muted-foreground text-sm">Deploy on your infra. Cloudflare, Kubernetes, Docker.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CodeExampleTabs() {
  const [activeExample, setActiveExample] = useState("typescript");

  const tabs = [
    { id: "typescript", label: "TypeScript" },
    { id: "python", label: "Python" },
    { id: "curl", label: "cURL" },
  ];

  const copyToClipboard = async (text: string, button: HTMLButtonElement) => {
    try {
      await navigator.clipboard.writeText(text.trim());
      const original = button.innerHTML;
      button.innerHTML = '<Check className="size-4" />Copied!';
      button.classList.add("text-primary");
      setTimeout(() => {
        button.innerHTML = original;
        button.classList.remove("text-primary");
      }, 2000);
    } catch (e) {
      console.error("Copy failed:", e);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between mb-4 border-b border-border pb-4">
        <h3 className="font-semibold">Code Examples</h3>
        <div className="flex gap-2" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeExample === tab.id}
              onClick={() => setActiveExample(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-colors ${
                activeExample === tab.id
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative" role="tabpanel">
        <pre className="bg-muted/50 border border-border rounded-xl p-4 font-mono text-sm overflow-x-auto">
          <code>{codeExamples[activeExample as keyof typeof codeExamples]}</code>
        </pre>
        <button
          onClick={(e) => copyToClipboard(codeExamples[activeExample as keyof typeof codeExamples], e.currentTarget)}
          className="absolute top-4 right-4 px-3 py-1.5 rounded text-xs font-mono bg-muted/50 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors flex items-center gap-1.5"
          aria-label="Copy code"
        >
          <Copy className="size-4" />
          Copy
        </button>
      </div>
    </div>
  );
}

function FeatureCard({ plane }: { plane: typeof corePlanes[0] }) {
  return (
    <article className="bg-card border border-border rounded-2xl p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-glow hover:-translate-y-1 cursor-pointer" tabIndex={0}>
      <div className="feature-icon mb-4 bg-primary/10">
        <plane.icon className="size-6 text-primary" aria-hidden="true" />
      </div>
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">{plane.badge}</span>
      </div>
      <h3 className="text-xl font-semibold mb-3">{plane.title}</h3>
      <p className="text-muted-foreground mb-5">{plane.description}</p>
      <ul className="space-y-3 text-sm">
        {plane.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <Check className="size-4 flex-shrink-0 mt-0.5 text-primary" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function IntegrationLogo({ name, href, svg }: { name: string; href: string; svg: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={name}
      className="w-12 h-12 rounded-xl bg-muted/30 border border-border flex items-center justify-center transition-all duration-200 hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
    >
      <span className="size-6">{svg}</span>
    </a>
  );
}

function ConnectorCategory({ category, description, icons }: { category: string; description: string; icons: Array<{ name: string; href: string; svg: React.ReactNode }> }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Layers className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h4 className="font-semibold">{category}</h4>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {icons.map((icon) => (
          <IntegrationLogo key={icon.name} name={icon.name} href={icon.href} svg={icon.svg} />
        ))}
      </div>
    </div>
  );
}

function MarketplaceCard({ skill }: { skill: typeof marketplaceSkills[0] }) {
  return (
    <article className="bg-card border border-border rounded-2xl p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-glow hover:-translate-y-1">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Sparkles className="size-6 text-primary" aria-hidden="true" />
        </div>
        <div>
          {skill.featured && <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-1">Featured</span>}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{skill.rating}</span>
            <Star className="size-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
            <span>{skill.installs} installs</span>
          </div>
        </div>
      </div>
      <h4 className="font-semibold mb-2">{skill.name}</h4>
      <p className="text-muted-foreground text-sm mb-4">{skill.description}</p>
      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {skill.tags.map((tag, i) => (
          <span key={i} className="px-2 py-0.5 rounded bg-muted/50">{tag}</span>
        ))}
      </div>
    </article>
  );
}

function PricingCard({ plan, isYearly }: { plan: typeof pricingPlans[0]; isYearly: boolean }) {
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const period = isYearly ? "year" : "month";

  return (
    <article className={`relative bg-card border border-border rounded-2xl p-8 transition-all duration-300 ${plan.popular ? "border-primary/50 shadow-glow" : ""}`} role="listitem">
      {plan.popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">Most Popular</div>
      )}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-1">{plan.name}</h3>
        <p className="text-muted-foreground text-sm">{plan.description}</p>
      </div>
      <div className="mb-6">
        {price !== null ? (
          <>
            <span className="text-5xl font-bold font-mono">${price}</span>
            <span className="text-muted-foreground font-mono">/{period}</span>
            {isYearly && price !== 0 && plan.monthlyPrice && (
              <span className="ml-2 text-xs text-muted-foreground">
                (${plan.monthlyPrice}/mo billed monthly)
              </span>
            )}
          </>
        ) : (
          <span className="text-5xl font-bold font-mono">Custom</span>
        )}
      </div>
      <ul className="space-y-3 mb-8" role="list">
        {plan.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <Check className="size-4 flex-shrink-0 mt-0.5 text-primary" aria-hidden="true" />
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>
      <Button className="w-full" variant={plan.variant} size="lg" asChild>
        <Link to={plan.name === "Enterprise" ? "/contact?enterprise=true" : "/auth?mode=signup"}>
          {plan.cta}
        </Link>
      </Button>
    </article>
  );
}

function ComparisonTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full" role="table">
        <thead>
          <tr className="border-b border-border">
            <th className="pb-4 pr-6 text-left font-mono text-xs text-muted-foreground uppercase tracking-wider">Capability</th>
            <th className="pb-4 pr-6 text-center font-medium">Open-Connect</th>
            <th className="pb-4 pr-6 text-center font-medium">Custom Proxy + Keys</th>
            <th className="pb-4 pr-6 text-center font-medium">Multiple SaaS Tools</th>
            <th className="pb-4 text-center font-medium">Single-Provider Gateways</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {comparisonData.map((row, i) => (
            <tr key={i}>
              <td className="py-4 pr-6 font-mono text-sm">{row.capability}</td>
              <td className="text-center text-primary font-medium">{row.openconnect}</td>
              <td className="text-center text-muted-foreground">{row.custom}</td>
              <td className="text-center text-muted-foreground">{row.saas}</td>
              <td className="text-center text-muted-foreground">{row.single}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TestimonialCard({ testimonial }: { testimonial: typeof testimonials[0] }) {
  return (
    <article className="bg-card border border-border rounded-2xl p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-glow hover:-translate-y-1">
      <div className="flex items-center gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="size-4 fill-yellow-400 text-yellow-400" aria-hidden="true" />
        ))}
      </div>
      <p className="text-foreground mb-6">"{testimonial.quote}"</p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-medium">{testimonial.avatar}</div>
        <div>
          <div className="font-medium">{testimonial.author}</div>
          <div className="text-muted-foreground text-sm">{testimonial.role}</div>
        </div>
      </div>
    </article>
  );
}

function DocCard({ title, description, href, icon: Icon }: { title: string; description: string; href: string; icon: React.ElementType }) {
  return (
    <article className="bg-card border border-border rounded-2xl p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-glow hover:-translate-y-1">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon className="size-6 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h4 className="font-semibold">{title}</h4>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      </div>
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-mono text-primary hover:underline">
        View Docs
        <ExternalLink className="size-4" />
      </a>
    </article>
  );
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="bg-card border border-border rounded-2xl p-6">
      <summary className="flex items-center justify-between cursor-pointer list-none">
        <span className="font-medium">{question}</span>
        <HelpCircle className="size-5 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pt-4 text-muted-foreground text-sm border-t border-border">{answer}</div>
    </details>
  );
}

function Home() {
  const { userId: user } = useClerkAuth();
  const [archTab, setArchTab] = useState("overview");
  const [isYearly, setIsYearly] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 pb-16 sm:px-6">
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 sm:pt-24 sm:pb-20 bg-hero">
        <div className="absolute inset-0 -z-10 bg-gradient-hero" aria-hidden="true"></div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true"></span>
          <span>v2.0 Released — Unified MCP Gateway, AI Gateway & Control Plane</span>
          <a href="https://github.com/hillstreet-org/open-connect/releases" className="ml-2 px-2 py-0.5 rounded text-[10px] font-mono bg-primary/20 text-primary hover:bg-primary/30 transition-colors" target="_blank" rel="noopener">Changelog</a>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] mb-6 text-gradient">
          <span className="block">Unified AI Agent</span>
          <span className="block">Integration Gateway</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-3xl mb-10">
          One platform to connect any AI client to tools, models, and automations. MCP Gateway, AI Gateway, App Connections, Marketplace, and Access Control — unified.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <Button asChild size="lg" className="w-full sm:w-auto group">
            {user ? (
              <Link to="/dashboard">Open workspace <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            ) : (
              <Link reloadDocument to="/auth" search={{ mode: "signup" }}>Start Free <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            )}
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
            <Link to="#docs">View Documentation</Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="w-full sm:w-auto">
            <a href="https://github.com/hillstreet-org/open-connect" target="_blank" rel="noopener" className="flex items-center gap-2">
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg> GitHub
            </a>
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="flex flex-wrap items-center gap-6 mb-12">
          <div className="flex items-center gap-4 text-muted-foreground text-sm font-mono">
            <span className="flex items-center gap-1"><Shield className="size-4" /> Open Source</span>
            <span className="flex items-center gap-1"><Circle className="size-4" /> Apache 2.0</span>
            <span className="flex items-center gap-1"><Check className="size-4" /> Production Ready</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <a href="https://github.com/hillstreet-org/open-connect" className="text-muted-foreground hover:text-primary transition-colors" target="_blank" rel="noopener" aria-label="GitHub Stars">
              <Star className="size-5" />
              <span className="hidden sm:inline">Star</span>
            </a>
            <a href="https://discord.gg/open-connect" className="text-muted-foreground hover:text-primary transition-colors" target="_blank" rel="noopener" aria-label="Discord">
              <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.442.748-.696 1.123a14.37 14.37 0 0 0-4.415 0 13.54 13.54 0 0 0-.698-1.124.077.077 0 0 0-.079-.037A19.734 19.734 0 0 0 3.676 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.083.083 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 5.597.077.077 0 0 0 .084-.028c.464-.74.873-1.492 1.233-2.254a.076.076 0 0 1 .079-.037c.231-.093.466-.178.704-.255a17.47 17.47 0 0 0 2.547 0c.238.077.473.162.704.255a.077.077 0 0 1 .079.037c.36.762.77 1.514 1.233 2.254a.077.077 0 0 0 .084.028 19.839 19.839 0 0 0 5.993-5.597.077.077 0 0 0 .032-.057A19.7 19.7 0 0 0 20.317 4.37a.066.066 0 0 0-.032-.027"/></svg>
            </a>
          </div>
        </div>

        {/* Architecture Diagram */}
        <div className="relative">
          <ArchitectureDiagram activeTab={archTab} onTabChange={setArchTab} />
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 border-y border-border bg-muted/30">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-gradient font-mono">500+</div>
            <div className="text-muted-foreground text-sm font-mono mt-1">Managed Connectors</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl sm:text-4xl font-bold text-gradient font-mono">∞</div>
            <div className="text-muted-foreground text-sm font-mono mt-1">Model Providers</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl sm:text-4xl font-bold text-gradient font-mono">99.9%</div>
            <div className="text-muted-foreground text-sm font-mono mt-1">Uptime SLA</div>
          </div>
          <div className="text-center border-l border-border">
            <div className="text-3xl sm:text-4xl font-bold text-gradient font-mono">&lt; 5min</div>
            <div className="text-muted-foreground text-sm font-mono mt-1">Time to First Automation</div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Core Capabilities</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Three planes, <span className="text-gradient">one platform</span></h2>
          <p className="text-muted-foreground text-lg sm:text-xl">MCP Gateway, AI Gateway, and Control Plane — unified so your agents just work.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {corePlanes.map((plane) => (
            <FeatureCard key={plane.id} plane={plane} />
          ))}
        </div>
      </section>

      {/* App Connections */}
      <section id="connections" className="py-20 bg-muted/30">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">App Connections</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">500+ <span className="text-gradient">managed connectors</span></h2>
          <p className="text-muted-foreground text-lg sm:text-xl">Link the services your agents work with. Each connection keeps its own permissions and credentials.</p>
        </div>

        <div className="space-y-16">
          {connectorCategories.map((cat, i) => (
            <ConnectorCategory key={i} category={cat.category} description={cat.description} icons={cat.icons} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" asChild size="lg">
            <a href="https://open-connect.site/marketplace" target="_blank" rel="noopener">View all 500+ connectors →</a>
          </Button>
        </div>
      </section>

      {/* Marketplace */}
      <section id="marketplace" className="py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Marketplace</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Skills, plugins & <span className="text-gradient">MCP tools</span></h2>
          <p className="text-muted-foreground text-lg sm:text-xl">Browse published skills, install in one click, share your own with the community.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {marketplaceSkills.map((skill, i) => (
            <MarketplaceCard key={i} skill={skill} />
          ))}
        </div>

        <div className="text-center">
          <Button asChild size="lg">
            <a href="https://open-connect.site/marketplace" target="_blank" rel="noopener">Browse Marketplace</a>
          </Button>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-muted/30">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Pricing</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Simple, <span className="text-gradient">transparent pricing</span></h2>
          <p className="text-muted-foreground text-lg sm:text-xl">Start free. Scale as you grow. No hidden fees.</p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-10">
          <div className="flex items-center gap-4 bg-card border border-border rounded-xl p-1">
            <button
              onClick={() => setIsYearly(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium font-mono transition-all ${!isYearly ? "text-primary bg-primary/10" : "text-muted-foreground"}`}
              aria-pressed={!isYearly}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium font-mono transition-all ${isYearly ? "text-primary bg-primary/10" : "text-muted-foreground"}`}
              aria-pressed={isYearly}
            >
              Yearly <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 ml-2">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6" role="list">
          {pricingPlans.map((plan, i) => (
            <PricingCard key={i} plan={plan} isYearly={isYearly} />
          ))}
        </div>

        {/* Pricing FAQ */}
        <div className="mt-16">
          <h3 className="text-center text-xl font-semibold mb-8">Questions?</h3>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {faqItems.map((item, i) => (
              <FAQItem key={i} question={item.question} answer={item.answer} />
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Trusted by developers</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Used by teams at <span className="text-gradient">innovative companies</span></h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((testimonial, i) => (
            <TestimonialCard key={i} testimonial={testimonial} />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-40 hover:opacity-100 transition-opacity duration-300">
          <span className="text-muted-foreground font-mono text-xs">Vercel</span>
          <span className="text-muted-foreground font-mono text-xs">Linear</span>
          <span className="text-muted-foreground font-mono text-xs">Stripe</span>
          <span className="text-muted-foreground font-mono text-xs">GitHub</span>
          <span className="text-muted-foreground font-mono text-xs">Cloudflare</span>
          <span className="text-muted-foreground font-mono text-xs">Notion</span>
        </div>
      </section>

      {/* Documentation */}
      <section id="docs" className="py-20 bg-muted/30">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Documentation</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Built for <span className="text-gradient">developers</span></h2>
          <p className="text-muted-foreground text-lg sm:text-xl">Comprehensive guides, API references, and examples to get you productive fast.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {docLinks.map((doc, i) => (
            <DocCard key={i} title={doc.title} description={doc.description} href={doc.href} icon={doc.icon} />
          ))}
        </div>

        <CodeExampleTabs />

        <div className="text-center mt-8">
          <Button asChild size="lg">
            <a href="https://open-connect.site/docs" target="_blank" rel="noopener">View All Documentation →</a>
          </Button>
        </div>
      </section>

      {/* Comparison */}
      <section id="comparison" className="py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">Comparison</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">Why <span className="text-gradient">Open-Connect</span> vs alternatives</h2>
          <p className="text-muted-foreground text-lg sm:text-xl">One gateway that replaces multiple tools. Compare against piecing together separate solutions.</p>
        </div>

        <ComparisonTable />
      </section>

      {/* Final CTA */}
      <section className="py-20 relative overflow-hidden bg-hero">
        <div className="absolute inset-0 -z-10 bg-gradient-hero" aria-hidden="true"></div>
        <div className="max-w-3xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true"></span>
            Ready to unify your AI stack?
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6 text-gradient">Start building with <span>Open-Connect</span> today</h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">Create a workspace, connect one account, and run your first automation in minutes. Free forever for individuals. No credit card required.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              {user ? (
                <Link to="/dashboard">Open Workspace</Link>
              ) : (
                <Link reloadDocument to="/auth" search={{ mode: "signup" }}>Start Free</Link>
              )}
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <a href="https://github.com/hillstreet-org/open-connect" target="_blank" rel="noopener">Self-Host on GitHub</a>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Circle className="size-4" /> Free forever plan</span>
            <span className="flex items-center gap-1.5"><Shield className="size-4" /> No credit card</span>
            <span className="flex items-center gap-1.5"><Zap className="size-4" /> Cancel anytime</span>
            <span className="flex items-center gap-1.5"><Globe className="size-4" /> Apache 2.0 license</span>
          </div>
        </div>
      </section>
    </div>
  );
}