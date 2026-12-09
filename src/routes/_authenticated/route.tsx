import {
  createFileRoute,
  Outlet,
  redirect,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth as useClerkAuth } from "@clerk/tanstack-react-start";
import { readWorkspaceSession } from "@/lib/clerk-session.functions";
import { WorkspaceShell } from "@/components/workspace-shell";

function hasCookie(namePrefix: string): boolean {
  return document.cookie.split(";").some((part) => {
    const name = part.trim().split("=")[0] ?? "";
    return name === namePrefix || name.startsWith(`${namePrefix}_`);
  });
}

/**
 * On a cold load ClerkJS sets the __session cookie only after its handshake
 * with the accounts portal completes, while __client_uat appears as soon as
 * ClerkJS has loaded and determined the signed-out state. Wait for the
 * session cookie, but give up shortly after ClerkJS reports loaded without
 * one (genuinely signed out) instead of burning the whole timeout.
 */
async function waitForClerkSessionCookie(timeoutMs = 5000): Promise<void> {
  const start = Date.now();
  let uatSeenAt: number | undefined;
  while (Date.now() - start < timeoutMs) {
    if (hasCookie("__session")) return;
    if (hasCookie("__client_uat")) {
      uatSeenAt ??= Date.now();
      if (Date.now() - uatSeenAt > 600) return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    let user = await readWorkspaceSession();
    if (!user && typeof window !== "undefined") {
      // Cold load race: the cookie check above ran before ClerkJS finished
      // syncing the session from the accounts portal. Redirecting here
      // looped dashboard -> sign-in -> portal -> dashboard forever, even
      // for signed-in users. Wait for the handshake, then decide once.
      await waitForClerkSessionCookie();
      user = await readWorkspaceSession();
    }
    if (!user) {
      throw redirect({
        to: "/sign-in/$",
        search: { redirect_url: location.href },
      });
    }
    return { user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Second layer: catches sessions that end while the app is open. The
  // beforeLoad above handles cold loads; this gate must never redirect
  // before Clerk reports loaded, or the cookie race returns.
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
