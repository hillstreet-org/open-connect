import { createFileRoute } from "@tanstack/react-router";
import { AgentGuidePage, agentGuideHead } from "@/components/agent-guide-page";

export const Route = createFileRoute("/_authenticated/cookbook")({
  head: () => agentGuideHead("cookbook"),
  component: () => <AgentGuidePage kind="cookbook" />,
});
