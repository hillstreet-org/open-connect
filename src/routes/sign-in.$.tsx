import { SignIn } from "@clerk/tanstack-react-start";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { clerkPortalUrl } from "@/lib/portal-hosts";

export const Route = createFileRoute("/sign-in/$")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const href = clerkPortalUrl(window.location.hostname);
    if (href) throw redirect({ href, reloadDocument: true });
  },
  component: Page,
});

function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn />
    </div>
  );
}
