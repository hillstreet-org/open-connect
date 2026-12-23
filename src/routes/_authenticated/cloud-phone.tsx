import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AppWindow,
  ArrowDownToLine,
  Battery,
  FileText,
  ExternalLink,
  LockKeyhole,
  MonitorSmartphone,
  Power,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Smartphone,
  Wifi,
  Workflow,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/cloud-phone")({
  head: () => ({
    meta: [{ title: "Cloud Phone — Open-Connect" }, { name: "robots", content: "noindex" }],
  }),
  component: CloudPhonePage,
});

const sections = [
  { value: "overview", label: "Overview", icon: MonitorSmartphone },
  { value: "devices", label: "Devices", icon: Smartphone },
  { value: "apps", label: "Apps", icon: AppWindow },
  { value: "files", label: "Files", icon: FileText },
  { value: "automation", label: "Automation", icon: Workflow },
  { value: "activity", label: "Activity", icon: Activity },
  { value: "settings", label: "Settings", icon: Settings2 },
] as const;

function PhonePreview() {
  return (
    <div className="mx-auto w-full max-w-[280px] rounded-[2.5rem] border-[5px] border-zinc-800 bg-zinc-950 p-2 shadow-2xl">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#101827] text-white">
        <div className="flex items-center justify-between px-5 pt-3 text-[10px] font-medium">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <Wifi className="size-3" />
            <Battery className="size-3" />
          </span>
        </div>
        <div className="mx-auto mt-3 h-1.5 w-16 rounded-full bg-zinc-700" />
        <div className="flex min-h-[390px] flex-col items-center justify-center px-5 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-3xl border border-white/10 bg-white/5">
            <Smartphone className="size-8 text-zinc-300" />
          </div>
          <p className="text-sm font-semibold">Virtual Android device</p>
          <p className="mt-2 text-xs leading-5 text-zinc-400">
            Boot the persistent Android Virtual Device on your host to show its live screen here. This
            preview is not a simulated live device.
          </p>
          <Badge
            variant="outline"
            className="mt-4 border-amber-400/40 bg-amber-400/10 text-amber-200"
          >
            Waiting for device
          </Badge>
          <div className="mt-8 grid w-full grid-cols-4 gap-3 opacity-50">
            {["Phone", "Messages", "Camera", "Settings"].map((name) => (
              <div key={name} className="flex flex-col items-center gap-2">
                <div className="size-10 rounded-2xl bg-white/10" />
                <span className="text-[9px] text-zinc-300">{name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto mb-2 h-1 w-24 rounded-full bg-white/70" />
      </div>
    </div>
  );
}

function EmptySection({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
      <Smartphone className="mb-3 size-8 text-muted-foreground" />
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
      <Badge variant="outline" className="mt-3">
        Device connection required
      </Badge>
    </div>
  );
}

function CloudPhonePage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MonitorSmartphone className="size-4" /> Device workspace
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Cloud Phone</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            A persistent Android virtual device hosted on your authorized Mac, with a Cloudflare control
            plane and a temporary GitHub Actions emulator for smoke tests.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5">
            <ShieldCheck className="size-3.5" /> USD 0 policy
          </Badge>
          <Badge variant="secondary">Not connected</Badge>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Device screen</CardTitle>
                <CardDescription>
                  Open the owner-protected host console for live screen, touch and keyboard control.
                </CardDescription>
              </div>
              <Badge variant="outline">Offline</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <PhonePreview />
            <div className="mt-4 flex justify-center">
              <a
                href="https://phone.open-connect.site"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Open secure phone console <ExternalLink className="size-4" />
              </a>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Connection status</CardTitle>
              <CardDescription>Persistent device enrollment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Device registry</span>
                <Badge variant="outline">Ready</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Android bridge</span>
                <Badge variant="secondary">Not paired</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Live stream</span>
                <Badge variant="secondary">Unavailable</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Cloudflare API</span>
                <Badge variant="outline">Control plane</Badge>
              </div>
              <p className="rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
                The production D1 registry is currently empty. No device is claimed as online until
                an authenticated bridge heartbeat and live screen transport are verified.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Runtime limits</CardTitle>
              <CardDescription>Enforced free-first operating policy</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span>Persistent devices</span>
                <strong>1 maximum</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Ephemeral jobs</span>
                <strong>1 concurrent</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Unapproved spend</span>
                <strong>USD 0</strong>
              </div>
              <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
                <LockKeyhole className="size-3.5" /> No paid provider provisioning or trial
                overages.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Temporary emulator</CardTitle>
              <CardDescription>
                Boot test only; not a persistent or interactive phone.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <a
                className="inline-flex items-center gap-2 text-sm font-medium text-primary underline underline-offset-4"
                href="https://github.com/hillstreet-org/open-connect/actions/workflows/cloud-android-ephemeral.yml"
                target="_blank"
                rel="noreferrer"
              >
                <ArrowDownToLine className="size-4" /> Open GitHub Actions workflow
              </a>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          {sections.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="gap-2">
              <Icon className="size-4" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Persistent phone</CardDescription>
                <CardTitle className="text-2xl">0 connected</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                One owner-scoped device slot is reserved.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active sessions</CardDescription>
                <CardTitle className="text-2xl">0</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                No live bridge session has been established.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Automation jobs</CardDescription>
                <CardTitle className="text-2xl">0 running</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Execution remains disabled until a device is paired.
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Enrollment checklist</CardTitle>
              <CardDescription>Required before live screen control can be enabled.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex gap-2">
                <ShieldCheck className="mt-0.5 size-4 text-muted-foreground" />
                <span>Clerk-authenticated owner session</span>
              </div>
              <div className="flex gap-2">
                <Wifi className="mt-0.5 size-4 text-muted-foreground" />
                <span>Persistent Android AVD booted on the trusted host</span>
              </div>
              <div className="flex gap-2">
                <RefreshCw className="mt-0.5 size-4 text-muted-foreground" />
                <span>Heartbeat and reconnect verification</span>
              </div>
              <div className="flex gap-2">
                <Power className="mt-0.5 size-4 text-muted-foreground" />
                <span>Screen stream and input round-trip test</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="devices">
          <EmptySection
            title="No device enrolled"
            description="The device registry is empty. Enroll the virtual Android host and boot the persistent AVD before using remote screen, app, or file controls."
          />
        </TabsContent>
        <TabsContent value="apps">
          <EmptySection
            title="App inventory unavailable"
            description="Installed apps can be listed after the virtual Android bridge reports package metadata."
          />
        </TabsContent>
        <TabsContent value="files">
          <EmptySection
            title="Device files unavailable"
            description="File browsing and transfers remain disabled until the virtual Android bridge is authenticated and scoped."
          />
        </TabsContent>
        <TabsContent value="automation">
          <EmptySection
            title="Automation is waiting"
            description="Automation controls will be enabled only after a live device session and permission checks pass."
          />
        </TabsContent>
        <TabsContent value="activity">
          <EmptySection
            title="No device activity yet"
            description="Connection, lifecycle, and user actions will appear here after enrollment."
          />
        </TabsContent>
        <TabsContent value="settings">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Security</CardTitle>
                <CardDescription>Owner-scoped device access</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Clerk identity is the source of user authorization.</p>
                <p>Short-lived bridge credentials; no long-lived ADB secrets in browser storage.</p>
                <p>Audit all pairing, control, and disconnect events.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Runtime policy</CardTitle>
                <CardDescription>Zero-cost and bounded concurrency</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>Maximum one persistent device.</p>
                <p>Maximum one ephemeral CI emulator.</p>
                <p>Unknown-cost providers are blocked.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
}
