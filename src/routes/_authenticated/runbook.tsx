import { createFileRoute } from "@tanstack/react-router";
import { AgentGuidePage, agentGuideHead } from "@/components/agent-guide-page";

export const Route = createFileRoute("/_authenticated/runbook")({
  head: () => agentGuideHead("runbook"),
  component: () => <AgentGuidePage kind="runbook" />,
});
