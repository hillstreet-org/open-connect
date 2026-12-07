import { SignUp } from "@clerk/tanstack-react-start";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { clerkPortalUrl } from "@/lib/portal-hosts";

export const Route = createFileRoute("/sign-up/$")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const href = clerkPortalUrl(window.location.hostname, true);
    if (href) throw redirect({ href, reloadDocument: true });
  },
  component: Page,
});

function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUp />
    </div>
  );
}
