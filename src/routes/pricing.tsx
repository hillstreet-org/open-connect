import { PricingTable, useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Plans — Open-Connect" },
      {
        name: "description",
        content:
          "Professional plans for individuals, teams, and enterprises. Personal and organization subscriptions, commercial licensing, and shared workspaces.",
      },
    ],
  }),
  component: PricingPage,
});

/**
 * Commercial pricing. Plans, prices, trials, currencies, seat limits and
 * features are served from Clerk Billing; nothing is hard-coded here.
 * Two tables: `user` plans for individuals / professionals, `organization`
 * plans for teams and enterprises (seat-limited, shared organizations,
 * per-company isolation). Public users can subscribe after signing in;
 * organization subscriptions attach to `hillstreet-org` style workspaces.
 */
function PricingPage() {
  const { isSignedIn } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Open-Connect
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Plans for individuals, teams, and enterprises
        </h1>
        <p className="mt-4 text-muted-foreground">
          Choose a personal plan or an organization plan. Enterprise workspaces get shared
          connections, role-based administration, member invitations, verified domains, and
          organization billing.
        </p>
        {!isSignedIn ? (
          <p className="mt-3 text-sm text-muted-foreground">Sign in to start a subscription.</p>
        ) : null}
      </div>

      <div className="mt-12 space-y-12">
        <section>
          <h2 className="mb-5 text-xl font-semibold tracking-tight">
            Individuals &amp; professionals
          </h2>
          <PricingTable for="user" newSubscriptionRedirectUrl="/dashboard" />
        </section>

        <section>
          <h2 className="mb-5 text-xl font-semibold tracking-tight">Teams &amp; enterprises</h2>
          <PricingTable for="organization" newSubscriptionRedirectUrl="/dashboard" />
        </section>
      </div>
    </section>
  );
}
