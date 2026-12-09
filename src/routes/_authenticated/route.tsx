import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth as useClerkAuth } from "@clerk/tanstack-react-start";
import { readWorkspaceSession } from "@/lib/clerk-session.functions";
import { WorkspaceShell } from "@/components/workspace-shell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  // Fast path only: when the __session cookie is already present (in-app
  // navigation), the server check resolves immediately. On a cold load the
  // cookie is set by ClerkJS asynchronously after its accounts handshake,
  // so a null here does NOT mean signed out - the component gate below
  // waits for Clerk's loaded state before redirecting. Redirecting from
  // beforeLoad on a null cookie raced the handshake and looped
  // dashboard -> sign-in -> accounts portal -> dashboard.
  beforeLoad: async () => {
    const user = await readWorkspaceSession();
    return { user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      void navigate({
        to: "/sign-in/$",
        search: { redirect_url: location.href },
        replace: true,
      });
    }
  }, [isLoaded, isSignedIn, location.href, navigate]);

  if (!isLoaded || !isSignedIn) return null;

  return (
    <WorkspaceShell>
      <Outlet />
    </WorkspaceShell>
  );
}
