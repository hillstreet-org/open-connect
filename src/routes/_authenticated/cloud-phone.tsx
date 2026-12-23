import { createFileRoute } from "@tanstack/react-router";
import { Cloud, ShieldCheck, Timer, Smartphone } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/cloud-phone")({
  head: () => ({
    meta: [{ title: "Cloud Phone — Open-Connect" }, { name: "robots", content: "noindex" }],
  }),
  component: CloudPhonePage,
});

function CloudPhonePage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Smartphone className="size-4" /> Android runtime
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Cloud Phone</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Manage persistent Android devices and temporary devices for agent jobs from one
          provider-neutral control plane.
        </p>
      </header>

      <Card className="border-amber-500/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-amber-600" />
            <CardTitle className="text-base">Provisioning is currently disabled</CardTitle>
            <Badge variant="outline">USD 0 policy</Badge>
          </div>
          <CardDescription>
            No Android provider has verified durable zero-cost capacity. Open Connect will not
            create a paid instance, start a trial with overage, or silently activate a subscription.
          </CardDescription>
        </CardHeader>
      </Card>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Cloud className="size-5" />
              <CardTitle className="text-base">Persistent device</CardTitle>
            </div>
            <CardDescription>
              Reusable device with retained app state and snapshots.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Target:</strong> one owner-scoped Android device.
            </p>
            <p>
              <strong>Lifecycle:</strong> create, start, stop, snapshot, restore.
            </p>
            <p>
              <strong>Current state:</strong> not provisioned.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Timer className="size-5" />
              <CardTitle className="text-base">Ephemeral device</CardTitle>
            </div>
            <CardDescription>Short-lived device for tests and automation jobs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Target:</strong> one concurrent job-scoped device.
            </p>
            <p>
              <strong>Lifecycle:</strong> provision, connect, execute, clean up.
            </p>
            <p>
              <strong>Current state:</strong> not provisioned; no persistent free runtime is
              verified.
            </p>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ephemeral emulator smoke test</CardTitle>
          <CardDescription>
            A manual GitHub Actions job can boot a temporary Android 35 emulator, collect basic
            diagnostics and a boot screenshot, then destroy the runner when the job ends. It is not
            an interactive remote phone and does not retain app state.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm">
          <a
            className="font-medium text-primary underline underline-offset-4"
            href="https://github.com/hillstreet-org/open-connect/actions/workflows/cloud-android-ephemeral.yml"
            target="_blank"
            rel="noreferrer"
          >
            Open ephemeral Android workflow
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Runtime architecture</CardTitle>
          <CardDescription>
            Cloudflare provides the authenticated control plane and metadata; a separate Android
            virtualization provider is required to run the operating system.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <strong>D1</strong>
            <p className="text-muted-foreground">Device registry and audit metadata.</p>
          </div>
          <div>
            <strong>Workers / Durable Objects</strong>
            <p className="text-muted-foreground">
              Authenticated orchestration and per-device lifecycle leases.
            </p>
          </div>
          <div>
            <strong>Queues</strong>
            <p className="text-muted-foreground">Bounded provisioning and expiry cleanup jobs.</p>
          </div>
          <div>
            <strong>R2</strong>
            <p className="text-muted-foreground">Encrypted snapshots and job artifacts.</p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
