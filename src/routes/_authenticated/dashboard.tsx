import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Boxes,
  ListTodo,
  Plug,
  Layers,
  LayoutDashboard,
  CalendarClock,
  Workflow,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ProfileAvatarBadge } from "@/components/user-menu";
import { useRoles } from "@/hooks/use-roles";
import { roleLabel } from "@/lib/rbac";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Open-Connect" },
      {
        name: "description",
        content: "Workspace hub: projects, tasks, Studio, and marketplace resources.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

const hubBlocks = [
  {
    to: "/schedule" as const,
    icon: CalendarClock,
    title: "Schedule",
    body: "Schedule linked AI response automations and check upcoming runs.",
    badge: "Plan",
  },
  {
    to: "/automations" as const,
    icon: Workflow,
    title: "Automations",
    body: "Manage automation actions and review their execution status.",
    badge: "Automate",
  },
  {
    to: "/studio" as const,
    icon: LayoutDashboard,
    title: "Studio",
    body: "Create agents, skills, prompts, plugins, custom MCP, and connectors.",
    badge: "Create",
  },
  {
    to: "/tasks" as const,
    icon: ListTodo,
    title: "Tasks",
    body: "Track work and follow progress across your projects.",
    badge: "Workspace",
  },
  {
    to: "/projects" as const,
    icon: Layers,
    title: "Projects",
    body: "Organize tasks, agents, and resources around your work.",
    badge: "Work",
  },
];

const overviewLinks = [
  {
    icon: Layers,
    label: "Toolkits",
    body: "Manage collections of resources.",
    to: "/toolkits" as const,
  },
  {
    icon: Plug,
    label: "Connectors",
    body: "Manage connected apps and accounts.",
    to: "/connections" as const,
  },
  {
    icon: Boxes,
    label: "Marketplace",
    body: "Browse published resources.",
    to: "/resources" as const,
  },
];

function Dashboard() {
  const { primary, loading: rolesLoading, can } = useRoles();
  const { user, loading: profileLoading } = useAuth();
  const name = user?.user_metadata.display_name ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
        {!profileLoading && user ? (
          <ProfileAvatarBadge
            name={name}
            email={user.email}
            avatarUrl={user.user_metadata.avatar_url ?? null}
          />
        ) : (
          <Skeleton className="size-10 shrink-0 rounded-full" />
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold sm:text-3xl">
              {profileLoading ? "Workspace" : `Welcome${name ? `, ${name}` : ""}`}
            </h1>
            {!rolesLoading ? (
              <Badge variant="secondary" className="text-[10px] uppercase">
                {roleLabel(primary)}
              </Badge>
            ) : null}
          </div>
          {profileLoading ? (
            <Skeleton className="mt-2 h-4 w-40" />
          ) : (
            <p className="mt-1 truncate text-sm text-muted-foreground">{user?.email}</p>
          )}
        </div>
      </div>

      {/* Primary hub */}
      <h2 className="mt-10 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Workspace hub
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {hubBlocks.map((block) => (
          <Link key={block.to} to={block.to} className="block">
            <Card className="h-full shadow-panel transition-colors hover:border-primary/40">
              <CardHeader className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <block.icon className="size-4" />
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {block.badge}
                  </Badge>
                </div>
                <CardTitle className="mt-3 text-base">{block.title}</CardTitle>
                <CardDescription className="text-xs">{block.body}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Overview
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {overviewLinks
          .filter((link) => link.to !== "/toolkits" || can("manage_toolkits"))
          .map((link) => (
            <Link key={link.label} to={link.to} className="block">
              <Card className="h-full shadow-panel transition-colors hover:border-primary/40">
                <CardHeader className="p-4 pb-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <link.icon className="size-3.5" />
                  </span>
                  <CardTitle className="mt-2 text-base">{link.label}</CardTitle>
                  <CardDescription className="mt-1 text-xs">{link.body}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Open your user menu at the bottom of the sidebar for organizations and workspaces, API keys
        & MCP, credentials, settings, and administration available to your role.
      </p>
    </div>
  );
}
