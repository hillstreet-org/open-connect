import { createFileRoute } from "@tanstack/react-router";
import { AgentGuidePage, agentGuideHead } from "@/components/agent-guide-page";

export const Route = createFileRoute("/_authenticated/playbook")({
  head: () => agentGuideHead("playbook"),
  component: () => <AgentGuidePage kind="playbook" />,
});
