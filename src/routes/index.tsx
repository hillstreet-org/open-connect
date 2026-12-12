import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  Layers,
  Plug,
  Shield,
  Sparkles,
  Terminal,
  Zap,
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
          "Open-Connect is a unified AI agent integration gateway. One platform for MCP Gateway, AI Gateway, App Connections, Marketplace, and Access Control. Connect your AI clients to workspace tools, models, and automations.",
      },
      { property: "og:title", content: "Open-Connect — Unified AI Agent Integration Gateway" },
      {
        property: "og:description",
        content:
          "Use MCP for workspace tools, AI Gateway for models, and one workspace to manage connections and automations.",
      },
    ],
  }),
  component: Home,
});

const repository = "https://github.com/hillstreet-org/open-connect";
const mcpEndpoint = "https://mcp.open-connect.site/mcp";
const modelEndpoint = "https://open-connect.site/v1";

const corePlanes = [
  {
    id: "mcp-gateway",
    icon: Plug,
    badge: "MCP Gateway",
    title: "One endpoint for workspace tools",
    description:
      "Connect MCP clients such as Codex, Claude Code, and ChatGPT to tools from your workspace.",
    features: [
      "Sign in and authorize your client with OAuth",
      "Inspect the tools available to each connection",
      "Manage and revoke access from your workspace",
    ],
    color: "primary",
  },
  {
    id: "ai-gateway",
    icon: Cpu,
    badge: "AI Gateway",
    title: "One API for your models",
    description: "Connect model providers and use them through an OpenAI-compatible endpoint.",
    features: [
      "Bring your own keys or use gateway-managed models",
      "Send chat, embedding, and vision requests",
      "Track usage per client, key, and model",
    ],
    color: "accent",
  },
  {
    id: "control-plane",
    icon: Shield,
    badge: "Control Plane",
    title: "Workspace access and operations",
    description: "Manage connections, credentials, tasks, and automations from the workspace.",
    features: [
      "Manage workspace roles and scoped credentials",
      "Schedule tasks and automations",
      "Inspect run history and usage",
    ],
    color: "destructive",
  },
];

const architectureDetails = {
  mcp: {
    label: "MCP Gateway",
    endpoint: mcpEndpoint,
    items: [
      { title: "OAuth", description: "Sign in and approve access from your MCP client." },
      { title: "Tool discovery", description: "See the workspace tools available to your client." },
      {
        title: "Scoped connections",
        description: "Each app connection keeps its own credentials and permissions.",
      },
    ],
  },
  ai: {
    label: "AI Gateway",
    endpoint: modelEndpoint,
    items: [
      {
        title: "Model providers",
        description: "Access connected providers through one OpenAI-compatible API.",
      },
      { title: "Gateway keys", description: "Issue model API keys from your workspace." },
      { title: "Usage tracking", description: "Inspect usage by client, key, and model." },
    ],
  },
  control: {
    label: "Control Plane",
    endpoint: null,
    items: [
      {
        title: "Connections",
        description: "Review the accounts and tools authorized for your workspace.",
      },
      { title: "Workspace roles", description: "Manage access for workspace members." },
      { title: "Automations", description: "Schedule runs and review their execution history." },
    ],
  },
};

type ArchitectureTab = "overview" | keyof typeof architectureDetails;

const connections = [
  { name: "GitHub", description: "Repositories and issues", icon: Terminal },
  { name: "Notion", description: "Pages and databases", icon: Layers },
  { name: "Slack", description: "Channels and messages", icon: Plug },
  { name: "Google Drive", description: "Files and documents", icon: Database },
];

const marketplaceCategories = [
  {
    name: "Skills",
    description: "Reusable instructions and workflows for AI agents.",
    icon: Sparkles,
  },
  {
    name: "Plugins",
    description: "Packages that add capabilities to compatible clients.",
    icon: Layers,
  },
  {
    name: "MCP servers",
    description: "Tool servers that compatible AI clients can connect to.",
    icon: Plug,
  },
];

const codeExamples = [
  {
    label: "cURL",
    command: "curl --fail --silent --show-error https://mcp.open-connect.site/health",
  },
  { label: "Codex", command: "codex mcp add open-connect --url " + mcpEndpoint },
  { label: "Claude Code", command: "claude mcp add --transport http open-connect " + mcpEndpoint },
] as const;

const docLinks = [
  {
    title: "Platform guide",
    description: "Understand how Open-Connect works and where to start.",
    href: repository + "/blob/main/docs/OPEN_CONNECT_BOOK.md",
    icon: Layers,
  },
  {
    title: "MCP client setup",
    description: "Configure OAuth for ChatGPT, Codex, Claude, and other clients.",
    href: repository + "/blob/main/docs/CLERK_OAUTH_SETUP.md",
    icon: Plug,
  },
  {
    title: "AI Gateway",
    description: "Connect model providers and call the OpenAI-compatible API.",
    href: repository + "/blob/main/docs/MODEL_GATEWAY.md",
    icon: Cpu,
  },
  {
    title: "App connections",
    description: "Configure app connectors and manage their credentials.",
    href: repository + "/blob/main/docs/AI_APP_CONNECTOR_SETUP.md",
    icon: Globe,
  },
];

function ArchitectureDiagram({
  activeTab,
  onTabChange,
}: {
  activeTab: ArchitectureTab;
  onTabChange: (tab: ArchitectureTab) => void;
}) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "mcp", label: "MCP Gateway" },
    { id: "ai", label: "AI Gateway" },
    { id: "control", label: "Control Plane" },
  ] as const;
  const detail = activeTab === "overview" ? null : architectureDetails[activeTab];

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <div
        className="flex border-b border-border bg-muted/50 px-4 overflow-x-auto"
        role="group"
        aria-label="Architecture views"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            aria-controls="architecture-view"
            onClick={() => onTabChange(tab.id)}
            className={`tab-btn px-4 py-3 text-sm font-mono whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? "border-b-2 border-primary text-foreground"
                : "border-b-2 border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div id="architecture-view" className="p-4 sm:p-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="relative h-64 bg-muted/30 rounded-xl border border-border flex items-center justify-center">
              <div className="relative w-full h-full max-w-4xl mx-auto px-4">
                {/* AI Clients */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Zap className="size-4" />
                  AI Clients
                </div>

                {/* MCP Gateway */}
                <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-primary/10 border border-primary/30 text-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Plug className="size-4" />
                  MCP Gateway
                </div>

                {/* AI Gateway & Control Plane */}
                <div className="absolute top-44 left-16 bg-accent/10 border border-accent/30 text-accent px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Cpu className="size-4" />
                  AI Gateway
                </div>
                <div className="absolute top-44 right-16 bg-destructive/10 border border-destructive/30 text-destructive px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Shield className="size-4" />
                  Control Plane
                </div>

                {/* App Connections */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-warning/10 border border-warning/30 text-warning px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                  <Layers className="size-4" />
                  App Connections
                </div>

                {/* Connections lines */}
                <div className="absolute left-1/2 top-30 w-px h-12 bg-primary/30 -translate-x-1/2" />
                <div className="absolute left-1/2 top-50 w-px h-12 bg-primary/30 -translate-x-1/2" />
                <div className="absolute left-1/2 top-50 w-40 h-px bg-primary/30 -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute right-1/2 top-50 w-40 h-px bg-destructive/30 translate-x-1/2 -translate-y-1/2" />
                <div className="absolute left-20 top-62 w-px h-10 bg-accent/30" />
                <div className="absolute right-20 top-62 w-px h-10 bg-destructive/30" />
                <div className="absolute left-1/2 top-62 w-px h-10 bg-primary/30 -translate-x-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {corePlanes.map((plane) => (
                <div
                  key={plane.id}
                  className="bg-muted/30 border border-border rounded-xl p-5 text-center"
                >
                  <div className={`feature-icon mx-auto mb-3 bg-${plane.color}/10`}>
                    <plane.icon
                      className="size-6"
                      style={{ color: `var(--color-${plane.color})` }}
                      aria-hidden="true"
                    />
                  </div>
                  <h4 className="font-semibold mb-1">{plane.badge}</h4>
                  <p className="text-muted-foreground text-sm">{plane.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {detail && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-semibold">{detail.label}</h3>
              {detail.endpoint && (
                <code className="break-all text-sm text-muted-foreground">{detail.endpoint}</code>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {detail.items.map(({ title, description }) => (
                <div key={title} className="rounded-xl border border-border bg-muted/30 p-4">
                  <h4 className="mb-2 font-medium">{title}</h4>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CodeExampleTabs() {
  const [activeExample, setActiveExample] = useState<(typeof codeExamples)[number]>(
    codeExamples[0],
  );
  const [copyMessage, setCopyMessage] = useState("");

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(activeExample.command);
      setCopyMessage("Command copied");
    } catch {
      setCopyMessage("Select the command to copy it manually");
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">MCP gateway commands</h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Command examples">
          {codeExamples.map((example) => (
            <button
              key={example.label}
              type="button"
              aria-pressed={activeExample === example}
              aria-controls="mcp-command"
              onClick={() => {
                setActiveExample(example);
                setCopyMessage("");
              }}
              className="rounded-lg px-3 py-1.5 font-mono text-sm text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
      <pre
        id="mcp-command"
        className="overflow-x-auto rounded-xl border border-border bg-muted/50 p-4 font-mono text-sm"
      >
        <code>{activeExample.command}</code>
      </pre>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={copyCommand}>
          <Copy className="size-4" aria-hidden="true" />
          Copy command
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {copyMessage}
        </p>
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
      <div className={`feature-icon mb-4 bg-${plane.color}/10`}>
        <plane.icon
          className="size-6"
          style={{ color: `var(--color-${plane.color})` }}
          aria-hidden="true"
        />
      </div>
      <div className="flex items-center gap-2 mb-3">
        <span className="campaign-chip bg-primary/10 text-primary border-primary/30">
          {plane.badge}
        </span>
      </div>
      <h3 className="text-xl font-semibold mb-3">{plane.title}</h3>
      <p className="text-muted-foreground mb-5">{plane.description}</p>
      <ul className="space-y-3 text-sm">
        {plane.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3">
            <Check
              className={`size-4 flex-shrink-0 mt-0.5 text-${plane.color}`}
              aria-hidden="true"
            />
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
          <h3 className="font-semibold">{title}</h3>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-mono text-primary hover:underline"
      >
        Read {title.toLowerCase()}
        <ExternalLink className="size-4" aria-hidden="true" />
      </a>
    </article>
  );
}

function Home() {
  const { userId: user } = useClerkAuth();
  const [archTab, setArchTab] = useState<ArchitectureTab>("overview");

  const workspaceLink = user ? (
    <Link to="/dashboard">
      Open workspace <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  ) : (
    <Link reloadDocument to="/auth" search={{ mode: "signup" }}>
      Create a workspace <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 pb-16 sm:px-6">
      <section
        aria-labelledby="home-title"
        className="relative bg-hero pb-12 pt-16 sm:pb-20 sm:pt-24"
      >
        <div className="absolute inset-0 -z-10 bg-gradient-hero" aria-hidden="true" />
        <h1
          id="home-title"
          className="campaign-reveal mb-6 text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl"
        >
          <span className="block">Unified AI Agent</span>
          <span className="block text-gradient">Integration Gateway</span>
        </h1>
        <p className="campaign-reveal mb-10 max-w-3xl text-lg text-muted-foreground sm:text-xl lg:text-2xl">
          Connect your AI clients to tools over MCP, use model providers through AI Gateway, and
          manage your app connections and automations in one workspace.
        </p>
        <div className="campaign-reveal mb-12 flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg">
            {workspaceLink}
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#docs">View documentation</a>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <a href={repository}>
              View on GitHub <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
        <ArchitectureDiagram activeTab={archTab} onTabChange={setArchTab} />
      </section>

      <section
        id="features"
        aria-labelledby="features-title"
        className="border-t border-border py-16 sm:py-20"
      >
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 id="features-title" className="font-display text-3xl font-bold sm:text-4xl">
            Tools, models, and <span className="text-gradient">workspace controls</span>
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {corePlanes.map((plane) => (
            <FeatureCard key={plane.id} plane={plane} />
          ))}
        </div>
      </section>

      <section
        id="connections"
        aria-labelledby="connections-title"
        className="rounded-2xl bg-muted/30 px-4 py-16 sm:px-8"
      >
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 id="connections-title" className="mb-4 font-display text-3xl font-bold sm:text-4xl">
            Connect your apps
          </h2>
          <p className="text-lg text-muted-foreground">
            Link the accounts your agents need and manage permissions for each connection.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {connections.map(({ name, description, icon: Icon }) => (
            <article key={name} className="rounded-2xl border border-border bg-card p-5">
              <Icon className="mb-3 size-5 text-primary" aria-hidden="true" />
              <h3 className="font-semibold">{name}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Button variant="outline" asChild size="lg">
            <Link to="/integrations" search={{ section: "api-key" }}>
              Explore integrations
            </Link>
          </Button>
        </div>
      </section>

      <section id="marketplace" aria-labelledby="marketplace-title" className="py-16 sm:py-20">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 id="marketplace-title" className="mb-4 font-display text-3xl font-bold sm:text-4xl">
            Marketplace
          </h2>
          <p className="text-lg text-muted-foreground">
            Find resources for your AI clients and workspace.
          </p>
        </div>
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {marketplaceCategories.map(({ name, description, icon: Icon }) => (
            <article key={name} className="rounded-2xl border border-border bg-card p-6">
              <Icon className="mb-3 size-5 text-primary" aria-hidden="true" />
              <h3 className="font-semibold">{name}</h3>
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

      <section
        id="pricing"
        aria-labelledby="pricing-title"
        className="rounded-2xl bg-muted/30 px-4 py-16 text-center sm:px-8"
      >
        <h2 id="pricing-title" className="mb-4 font-display text-3xl font-bold sm:text-4xl">
          Plans and pricing
        </h2>
        <p className="mx-auto mb-6 max-w-xl text-lg text-muted-foreground">
          See current plans for individuals, teams, and enterprises.
        </p>
        <Button asChild variant="outline" size="lg">
          <Link to="/pricing">View plans</Link>
        </Button>
      </section>

      <section id="docs" aria-labelledby="docs-title" className="scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 id="docs-title" className="mb-4 font-display text-3xl font-bold sm:text-4xl">
            Developer documentation
          </h2>
          <p className="text-lg text-muted-foreground">
            Set up a client, call the model API, or configure an app connection.
          </p>
        </div>
        <div className="mb-8 grid gap-6 md:grid-cols-2">
          {docLinks.map((doc) => (
            <DocCard key={doc.title} {...doc} />
          ))}
        </div>
        <CodeExampleTabs />
      </section>

      <section
        aria-labelledby="workspace-title"
        className="rounded-2xl border border-border bg-hero px-4 py-12 text-center sm:px-8"
      >
        <h2 id="workspace-title" className="mb-6 font-display text-3xl font-bold">
          Start building with Open-Connect
        </h2>
        <Button asChild size="lg">
          {workspaceLink}
        </Button>
      </section>
    </div>
  );
}
