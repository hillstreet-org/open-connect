import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { readWorkspaceSession } from "@/lib/clerk-session.functions";
import { WorkspaceShell } from "@/components/workspace-shell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const user = await readWorkspaceSession();
    if (!user)
      throw redirect({
        to: "/sign-in/$",
        search: { redirect_url: location.href },
      });
    return { user };
  },
  component: () => (
    <WorkspaceShell>
      <Outlet />
    </WorkspaceShell>
  ),
});
