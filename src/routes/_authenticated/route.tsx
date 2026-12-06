import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { readWorkspaceSession } from "@/lib/clerk-session.functions";
import { WorkspaceShell } from "@/components/workspace-shell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const user = await readWorkspaceSession();
    if (!user) throw redirect({ to: "/sign-in/$" });
    return { user };
  },
  component: () => (
    <WorkspaceShell>
      <Outlet />
    </WorkspaceShell>
  ),
});
