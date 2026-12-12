import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Plug,
  Sparkles,
  Shield,
  Zap,
  Layers,
  Cpu,
  Globe,
  Terminal,
  Check,
  ExternalLink,
} from "lucide-react";
import { useAuth as useClerkAuth } from "@clerk/tanstack-react-start";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Open-Connect — Unified AI Agent Integration Gateway" },
      {
        name: "description",
        content:
          "Open-Connect connects compatible AI clients to workspace tools, model providers, and automations through a unified gateway and control plane.",
      },
      { property: "og:title", content: "Open-Connect — Unified AI Agent Integration Gateway" },
      {
        property: "og:description",
        content:
          "Connect compatible AI clients to workspace tools and model providers through one gateway and control plane.",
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
    description:
      "Connect compatible MCP clients to the tools available in your workspace through a single endpoint.",
    features: [
      "OAuth 2.1 & scoped workspace keys",
      "Per-connection tool permissions",
      "Real-time tool discovery",
      "Review tools available to each connection",
    ],
    color: "primary",
  },
  {
    id: "ai-gateway",
    icon: Cpu,
    badge: "AI Gateway",
    title: "Multi-Provider Model Access",
    description:
      "Connect supported model providers through a shared API surface. Configure provider credentials and review usage from the workspace.",
    features: [
      "Supported model request types",
      "Per-client usage & billing",
      "Provider and model configuration",
      "Usage visibility by client and model",
    ],
    color: "primary",
  },
  {
    id: "control-plane",
    icon: Shield,
    badge: "Control Plane",
    title: "Workspace & Access Control",
    description:
      "Manage workspace connections, credentials, tasks, and automations with role-based access and activity history.",
    features: [
      "Workspace APIs for supported resources",
      "Workspace roles and scoped access",
      "Activity history and run visibility",
      "Manage supported resources through the workspace",
    ],
    color: "primary",
  },
];

const connectionCapabilities = [
  {
    title: "App connections",
    description: "Connect supported services and manage their access from your workspace.",
    icon: Plug,
  },
  {
    title: "MCP clients",
    description: "Authorize compatible clients to discover and use workspace tools.",
    icon: Terminal,
  },
  {
    title: "Model providers",
    description: "Configure provider access through the AI Gateway.",
    icon: Cpu,
  },
];

const marketplaceCategories = [
  {
    title: "Skills",
    description: "Reusable instructions and workflows for compatible AI agents.",
    icon: Sparkles,
  },
  {
    title: "Tools and agents",
    description: "Browse published tools, agents, and other workspace resources.",
    icon: Layers,
  },
  {
    title: "MCP servers",
    description: "Discover MCP servers for compatible AI clients.",
    icon: Plug,
  },
];

const repository = "https://github.com/hillstreet-org/open-connect";

const docLinks = [
  {
    title: "Platform guide",
    description: "Read the platform overview and setup guidance.",
    href: repository + "/blob/main/docs/OPEN_CONNECT_BOOK.md",
    icon: Layers,
  },
  {
    title: "MCP client setup",
    description: "Configure OAuth and connect compatible MCP clients.",
    href: repository + "/blob/main/docs/CLERK_OAUTH_SETUP.md",
    icon: Plug,
  },
  {
    title: "AI Gateway",
    description: "Review model provider and gateway configuration.",
    href: repository + "/blob/main/docs/MODEL_GATEWAY.md",
    icon: Cpu,
  },
  {
    title: "App connections",
    description: "Configure app connectors and their credentials.",
    href: repository + "/blob/main/docs/AI_APP_CONNECTOR_SETUP.md",
    icon: Globe,
  },
];

function ArchitectureDiagram({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "mcp", label: "MCP Gateway" },
    { id: "ai", label: "AI Gateway" },
    { id: "control", label: "Control Plane" },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div
        className="flex overflow-x-auto border-b border-border bg-muted/50 px-4"
        role="tablist"
        aria-label="Platform architecture"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            className={
              activeTab === tab.id
                ? "whitespace-nowrap border-b-2 border-primary px-4 py-3 text-sm font-mono text-foreground"
                : "whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-mono text-muted-foreground hover:text-foreground"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6" role="tabpanel">
        {activeTab === "overview" ? (
          <div className="space-y-6">
            <div className="relative flex h-64 items-center justify-center rounded-xl border border-border bg-muted/30">
              <div className="relative mx-auto h-full w-full max-w-4xl px-4">
                <div className="absolute left-1/2 top-4 inline-flex -translate-x-1/2 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <Zap className="size-4" aria-hidden="true" />
                  AI clients
                </div>
                <div className="absolute left-1/2 top-24 inline-flex -translate-x-1/2 items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <Plug className="size-4" aria-hidden="true" />
                  MCP Gateway
                </div>
                <div className="absolute left-8 top-44 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
                  <Cpu className="size-4 text-primary" aria-hidden="true" />
                  AI Gateway
                </div>
                <div className="absolute right-8 top-44 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
                  <Shield className="size-4 text-primary" aria-hidden="true" />
                  Control Plane
                </div>
                <div className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium">
                  <Layers className="size-4 text-primary" aria-hidden="true" />
                  App Connections
                </div>
                <div className="absolute left-1/2 top-[4.2rem] h-5 w-px -translate-x-1/2 bg-primary/30" />
                <div className="absolute left-1/2 top-[8.5rem] h-8 w-px -translate-x-1/2 bg-primary/30" />
                <div className="absolute left-1/2 top-[11.8rem] h-8 w-px -translate-x-1/2 bg-primary/30" />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {corePlanes.map((plane) => (
                <article
                  key={plane.id}
                  className="rounded-xl border border-border bg-muted/30 p-5 text-center"
                >
                  <div className="feature-icon mx-auto mb-3 bg-primary/10">
                    <plane.icon className="size-6 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="mb-1 font-semibold">{plane.badge}</h3>
                  <p className="text-sm text-muted-foreground">{plane.description}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "mcp" ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [
                "Client authorization",
                "Authorize compatible MCP clients through the configured sign-in flow.",
              ],
              ["Tool discovery", "Review the tools made available to each connected client."],
              ["Scoped access", "Manage connection permissions from the workspace."],
            ].map(([title, description]) => (
              <article key={title} className="rounded-xl border border-border bg-muted/30 p-5">
                <Check className="mb-3 size-5 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        ) : null}

        {activeTab === "ai" ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Provider connections", "Configure supported model providers from the workspace."],
              ["Shared API surface", "Use the gateway interface for supported model requests."],
              [
                "Usage visibility",
                "Review usage information by client, key, and model where available.",
              ],
            ].map(([title, description]) => (
              <article key={title} className="rounded-xl border border-border bg-muted/30 p-5">
                <Check className="mb-3 size-5 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        ) : null}

        {activeTab === "control" ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Connections", "Manage the services and accounts authorized for your workspace."],
              ["Workspace access", "Review member roles and scoped permissions."],
              [
                "Tasks and activity",
                "Manage automations and review their available execution history.",
              ],
            ].map(([title, description]) => (
              <article key={title} className="rounded-xl border border-border bg-muted/30 p-5">
                <Check className="mb-3 size-5 text-primary" aria-hidden="true" />
                <h3 className="mb-2 font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FeatureCard({ plane }: { plane: (typeof corePlanes)[0] }) {
  return (
    <article
      className="bg-card border border-border rounded-2xl p-6 transition-all duration-300 hover:border-primary/30 hover:shadow-glow hover:-translate-y-1 cursor-pointer"
      tabIndex={0}
    >
      <div className="feature-icon mb-4 bg-primary/10">
        <plane.icon className="size-6 text-primary" aria-hidden="true" />
      </div>
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20">
          {plane.badge}
        </span>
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

function DocCard({
  title,
  description,
  href,
  icon: Icon,
}: {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
}) {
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
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-mono text-primary hover:underline"
      >
        View Docs
        <ExternalLink className="size-4" />
      </a>
    </article>
  );
}

function Home() {
  const { userId: user } = useClerkAuth();
  const [archTab, setArchTab] = useState("overview");

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 pb-16 sm:px-6">
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 sm:pt-24 sm:pb-20 bg-hero">
        <div className="absolute inset-0 -z-10 bg-gradient-hero" aria-hidden="true"></div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true"></span>
          <span>Unified MCP Gateway, AI Gateway & Control Plane</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] mb-6 text-gradient">
          <span className="block">Unified AI Agent</span>
          <span className="block">Integration Gateway</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-3xl mb-10">
          Connect compatible AI clients to workspace tools and model providers through one gateway
          and control plane.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <Button asChild size="lg" className="w-full sm:w-auto group">
            {user ? (
              <Link to="/dashboard">
                Open workspace{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <Link reloadDocument to="/auth" search={{ mode: "signup" }}>
                Create account{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
            <a href="#docs">View Documentation</a>
          </Button>
          <Button asChild size="lg" variant="ghost" className="w-full sm:w-auto">
            <a
              href="https://github.com/hillstreet-org/open-connect"
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>{" "}
              GitHub
            </a>
          </Button>
        </div>

        {/* Useful links */}
        <div className="mb-12 flex flex-wrap items-center gap-5 text-sm">
          <a
            href={repository}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            Source repository
          </a>
          <a
            href="#marketplace"
            className="text-muted-foreground transition-colors hover:text-primary"
          >
            Marketplace
          </a>
          <a href="#docs" className="text-muted-foreground transition-colors hover:text-primary">
            Documentation
          </a>
        </div>

        {/* Architecture Diagram */}
        <div className="relative">
          <ArchitectureDiagram activeTab={archTab} onTabChange={setArchTab} />
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="py-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-primary/10 text-primary border border-primary/20 mb-4">
            Core Capabilities
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4">
            Three planes, <span className="text-gradient">one platform</span>
          </h2>
          <p className="text-muted-foreground text-lg sm:text-xl">
            MCP Gateway, AI Gateway, and Control Plane — unified so your agents just work.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {corePlanes.map((plane) => (
            <FeatureCard key={plane.id} plane={plane} />
          ))}
        </div>
      </section>

      {/* App Connections */}
      <section id="connections" className="bg-muted/30 py-20">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-mono font-medium text-primary">
            App Connections
          </span>
          <h2 className="mb-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Connect your <span className="text-gradient">workspace</span>
          </h2>
          <p className="text-lg text-muted-foreground sm:text-xl">
            Review available integrations, authorize the services you use, and manage access from
            one workspace.
          </p>
        </div>
        <div className="mb-10 grid gap-6 md:grid-cols-3">
          {connectionCapabilities.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-6">
              <Icon className="mb-3 size-6 text-primary" aria-hidden="true" />
              <h3 className="mb-2 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
        <div className="text-center">
          <Button variant="outline" asChild size="lg">
            <Link to="/integrations" search={{ section: "api-key" }}>
              Explore integrations
            </Link>
          </Button>
        </div>
      </section>

      {/* Marketplace */}
      <section id="marketplace" className="py-20">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-mono font-medium text-primary">
            Marketplace
          </span>
          <h2 className="mb-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Skills, tools and <span className="text-gradient">MCP resources</span>
          </h2>
          <p className="text-lg text-muted-foreground sm:text-xl">
            Browse the published catalogue of resources. Sign in when you are ready to view or
            download packages.
          </p>
        </div>
        <div className="mb-10 grid gap-6 md:grid-cols-3">
          {marketplaceCategories.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-6">
              <Icon className="mb-3 size-6 text-primary" aria-hidden="true" />
              <h3 className="mb-2 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
        <div className="text-center">
          <Button asChild size="lg">
            <Link to="/resources">Browse marketplace</Link>
          </Button>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="rounded-2xl bg-muted/30 px-4 py-16 text-center sm:px-8">
        <h2 className="mb-4 font-display text-3xl font-bold sm:text-4xl">Plans and billing</h2>
        <p className="mx-auto mb-6 max-w-xl text-lg text-muted-foreground">
          View current personal and organization plans in the live billing catalogue.
        </p>
        <Button asChild variant="outline" size="lg">
          <Link to="/pricing">View plans</Link>
        </Button>
      </section>

      {/* Documentation */}
      <section id="docs" className="bg-muted/30 py-20">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-mono font-medium text-primary">
            Documentation
          </span>
          <h2 className="mb-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Build with <span className="text-gradient">Open-Connect</span>
          </h2>
          <p className="text-lg text-muted-foreground sm:text-xl">
            Read the platform, MCP client, AI Gateway, and app connection guides.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {docLinks.map((doc) => (
            <DocCard
              key={doc.title}
              title={doc.title}
              description={doc.description}
              href={doc.href}
              icon={doc.icon}
            />
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 relative overflow-hidden bg-hero">
        <div className="absolute inset-0 -z-10 bg-gradient-hero" aria-hidden="true"></div>
        <div className="max-w-3xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-8">
            <span
              className="w-2 h-2 rounded-full bg-primary animate-pulse"
              aria-hidden="true"
            ></span>
            Ready to unify your AI stack?
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6 text-gradient">
            Start building with <span>Open-Connect</span> today
          </h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
            Explore the workspace, review available integrations, and check current plans before
            subscribing.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              {user ? (
                <Link to="/dashboard">Open Workspace</Link>
              ) : (
                <Link reloadDocument to="/auth" search={{ mode: "signup" }}>
                  Create account
                </Link>
              )}
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <a href={repository} target="_blank" rel="noopener noreferrer">
                View source
              </a>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm">
            <Link
              to="/pricing"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Plans and billing
            </Link>
            <Link
              to="/resources"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Marketplace
            </Link>
            <a
              href={repository}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Source repository
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
