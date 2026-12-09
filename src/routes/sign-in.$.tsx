import { SignIn } from "@clerk/tanstack-react-start";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { clerkPortalUrl } from "@/lib/portal-hosts";

export const Route = createFileRoute("/sign-in/$")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect_url: typeof search["redirect_url"] === "string" ? search["redirect_url"] : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (typeof window === "undefined") return;
    const href = clerkPortalUrl(window.location.hostname, false, search.redirect_url);
    if (href) throw redirect({ href, reloadDocument: true });
  },
  component: Page,
});

function Page() {
  const { redirect_url } = Route.useSearch();
  const fallbackRedirectUrl =
    redirect_url?.startsWith("/") && !redirect_url.startsWith("//") ? redirect_url : "/dashboard";
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn fallbackRedirectUrl={fallbackRedirectUrl} />
    </div>
  );
}
