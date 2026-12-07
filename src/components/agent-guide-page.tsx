import { Link } from "@tanstack/react-router";
import { ArrowRight, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { agentGuides, type GuideKind } from "@/lib/agent-guides";

const destinations = {
  cookbook: { to: "/studio", label: "Open Studio" },
  runbook: { to: "/tasks", label: "Open Tasks" },
  playbook: { to: "/automations", label: "Open Automations" },
} as const;

export function agentGuideHead(kind: GuideKind) {
  const { title, description } = agentGuides[kind];
  return {
    meta: [
      { title: `${title} — Open-Connect` },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
    ],
  };
}

export function AgentGuidePage({ kind }: { kind: GuideKind }) {
  const guide = agentGuides[kind];
  const destination = destinations[kind];

  async function copyChecklist(entry: (typeof guide.entries)[number]) {
    const steps = entry.steps.map((step, index) => `${index + 1}. ${step}`).join("\n");
    const sources = entry.sources.map(({ label, url }) => `- ${label} — ${url}`).join("\n");
    try {
      await navigator.clipboard.writeText(
        `# ${entry.title}\n\n${entry.description}\n\n${steps}\n\n## Verify\n${entry.check}\n\n## Sources\n${sources}\n`,
      );
      toast.success("Checklist copied");
    } catch {
      toast.error("Clipboard unavailable. Select the checklist text to copy it.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {guide.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{guide.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={destination.to}>
              {destination.label}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          {kind === "playbook" ? (
            <Button asChild size="sm">
              <Link to="/automations" search={{ template: "agent-fixture" }}>
                Open agent evaluation draft
              </Link>
            </Button>
          ) : null}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {guide.entries.map((entry) => (
          <Card key={entry.title} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base">{entry.title}</CardTitle>
              <CardDescription>{entry.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              <ol className="list-decimal space-y-2 pl-5 text-sm">
                {entry.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="rounded-md border bg-muted/30 p-3 text-sm">
                <p className="font-medium">Verify</p>
                <p className="mt-1 text-muted-foreground">{entry.check}</p>
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs" aria-label="Sources">
                {entry.sources.map(({ label, url }) => (
                  <li key={url}>
                    <a
                      className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label}
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                size="sm"
                className="mt-auto self-start"
                onClick={() => void copyChecklist(entry)}
                aria-label={`Copy checklist: ${entry.title}`}
              >
                <Copy className="size-4" />
                Copy checklist
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
