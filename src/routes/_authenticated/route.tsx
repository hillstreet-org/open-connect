import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@clerk/tanstack-react-start/server";
import { WorkspaceShell } from "@/components/workspace-shell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Clerk auth replaces Supabase session verification
    const { userId } = await auth();
    if (!userId) throw redirect({ to: "/sign-in/$" });
    return { user: { id: userId } };
  },
  component: () => (
    <WorkspaceShell>
      <Outlet />
    </WorkspaceShell>
  ),
});
