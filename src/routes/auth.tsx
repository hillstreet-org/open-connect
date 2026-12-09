import { createFileRoute, redirect } from "@tanstack/react-router";

type AuthMode = "signin" | "signup" | "reset" | "update_password";

// Clerk handles auth UI at /sign-in and /sign-up.
// Preserve legacy /auth route by redirecting to Clerk.
export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { mode?: AuthMode; returnTo?: string } => {
    const raw = search["mode"];
    const returnTo = typeof search["returnTo"] === "string" ? search["returnTo"] : "/dashboard";
    if (raw === "signup" || raw === "reset" || raw === "update_password")
      return { mode: raw, returnTo };
    return { returnTo };
  },
  beforeLoad: ({ search }) => {
    const to = search.mode === "signup" ? "/sign-up/$" : "/sign-in/$";
    throw redirect({ to, search: { redirect_url: search.returnTo } });
  },
});
