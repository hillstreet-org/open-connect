import { useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Free plan — Open-Connect" },
      { name: "description", content: "Create an Open-Connect workspace on the Free plan." },
    ],
  }),
  component: PricingPage,
});

function PricingPage() {
  const { isSignedIn } = useAuth();

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Pricing</h1>
      <Card className="mt-8 max-w-lg">
        <CardHeader>
          <CardTitle>Free</CardTitle>
          <CardDescription>No payment method required.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-3xl font-semibold">$0</p>
          <p className="text-sm text-muted-foreground">
            Create a workspace, browse the marketplace, and connect your existing apps and model
            providers. Connected providers may charge for their own usage.
          </p>
          <Button asChild>
            {isSignedIn ? (
              <Link to="/dashboard">Open dashboard</Link>
            ) : (
              <Link reloadDocument to="/auth" search={{ mode: "signup" }}>
                Get started free
              </Link>
            )}
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
