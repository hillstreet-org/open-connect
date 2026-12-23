import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AppWindow,
  ArrowDownToLine,
  ExternalLink,
  LockKeyhole,
  MonitorSmartphone,
  Plus,
  Power,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Smartphone,
  Wifi,
  Workflow,
  Apple,
  Monitor,
  Phone,
  TrendingUp,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  LayoutGrid,
  Barcode,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/cloud-phone")({
  head: () => ({
    meta: [{ title: "Cloud Phone — Open-Connect" }, { name: "robots", content: "noindex" }],
  }),
  component: CloudPhonePage,
});

type Platform = "android" | "ios";

type ProviderConfig = {
  id: string;
  label: string;
  platform: Platform;
  description: string;
  status: "supported" | "blocked" | "unavailable" | "implemented";
  capabilities: string[];
  icon: React.ComponentType<{ className?: string }>;
};

const PROVIDERS: ProviderConfig[] = [
  {
    id: "android-physical",
    label: "Physical Android",
    platform: "android",
    description: "ADB-connected Android device (e.g. Redmi A5) on owner Mac",
    status: "supported",
    capabilities: ["live-screen", "touch-input", "keyboard", "device-enrollment"],
    icon: Smartphone,
  },
  {
    id: "android-virtual",
    label: "Virtual Android",
    platform: "android",
    description: "Android virtual device (requires Android virtualization host)",
    status: "blocked",
    capabilities: [],
    icon: Monitor,
  },
  {
    id: "ios-physical",
    label: "Physical iPhone",
    platform: "ios",
    description: "iOS device enrollment via Apple pairing (future)",
    status: "blocked",
    capabilities: [],
    icon: Phone,
  },
  {
    id: "ios-simulator",
    label: "iOS Simulator",
    platform: "ios",
    description: "Apple Silicon Mac only via vphone-cli (local, not cloud-hosted)",
    status: "unavailable",
    capabilities: [],
    icon: Apple,
  },
];

const sections = [
  { value: "overview", label: "Overview", icon: MonitorSmartphone },
  { value: "platform-selector", label: "Platform Selector", icon: LayoutGrid },
  { value: "devices", label: "Devices", icon: Smartphone },
  { value: "sessions", label: "Sessions", icon: Activity },
  { value: "apps", label: "Apps", icon: AppWindow },
  { value: "files", label: "Files", icon: Barcode },
  { value: "automation", label: "Automation", icon: Workflow },
  { value: "activity", label: "Activity", icon: TrendingUp },
  { value: "settings", label: "Settings", icon: Settings2 },
] as const;

function renderIcon(Icon: React.ComponentType<{ className?: string }>) {
  return <Icon className="size-4" />;
}

function ProviderCard({ provider }: { provider: ProviderConfig }) {
  const statusColors: Record<string, string> = {
    supported: "bg-green-100 text-green-800 border-green-200",
    blocked: "bg-amber-100 text-amber-800 border-amber-200",
    unavailable: "bg-slate-100 text-slate-800 border-slate-200",
    implemented: "bg-blue-100 text-blue-800 border-blue-200",
  };
  return (
    <Card className="border-l-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          {renderIcon(provider.icon)} {provider.label}
        </CardTitle>
        <Badge variant="outline" className={statusColors[provider.status]}>
          {provider.status}
        </Badge>
      </CardHeader>
      <CardDescription className="text-xs">{provider.description}</CardDescription>
      <CardContent>
        <div className="flex items-start gap-1 text-[10px] text-muted-foreground">
          {provider.capabilities.map((cap) => (
            <span key={cap} className="border border-dashed rounded px-2 py-0.5">
              {cap}
            </span>
          ))}
          {provider.capabilities.length === 0 && (
            <span className="italic">No capabilities enabled</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-1">
        {provider.status === "supported" ? (
          <Button variant="outline" size="sm" className="w-full">
            Enroll Device
          </Button>
        ) : provider.status === "blocked" ? (
          <Button variant="outline" size="sm" disabled className="w-full text-muted-foreground">
            Infrastructure Required
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="w-full text-muted-foreground">
            Not Available
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

interface CloudPhoneDevice {
  id?: string;
  name: string;
  provider: string;
  serial: string;
  model: string;
  platform_version: string;
  status: string;
}

function DeviceRow({ device }: { device: CloudPhoneDevice }) {
  return (
    <Card className="border-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm">{device.name}</CardTitle>
        <Badge variant="outline">{device.provider.replace("-", " ").toUpperCase()}</Badge>
      </CardHeader>
      <CardDescription className="text-xs">{device.serial}</CardDescription>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div>
            <div className="font-mono text-[10px]">Model</div>
            <div>{device.model}</div>
          </div>
          <div>
            <div className="font-mono text-[10px]">Version</div>
            <div>{device.platform_version}</div>
          </div>
          <div>
            <div className="font-mono text-[10px]">Status</div>
            <div className={device.status === "ready" ? "text-green-600" : "text-amber-600"}>
              {device.status}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px]">Provider</div>
            <div>{device.provider}</div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-1 flex gap-2">
        <Button variant="outline" size="sm" className="flex-1">
          Start Session
        </Button>
        <Button variant="ghost" size="sm" className="flex-1">
          Settings
        </Button>
      </CardFooter>
    </Card>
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
  const [selectedPlatform, setSelectedPlatform] = React.useState<Platform | null>(null);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MonitorSmartphone className="size-4" /> Device workspace
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Cloud Phone</h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Select a platform to manage physical and virtual devices. Owner-scoped access via Clerk
            authentication.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5">
            <ShieldCheck className="size-3.5" /> USD 0 policy
          </Badge>
          <Badge variant="secondary">Not connected</Badge>
        </div>
      </header>

      {/* Platform Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform Selection</CardTitle>
          <CardDescription>
            Choose a platform to view available providers and enrolled devices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["android", "ios"].map((platform) => (
              <Button
                key={platform}
                variant={selectedPlatform === platform ? "default" : "outline"}
                className="w-full text-left gap-4 p-4"
                onClick={() => setSelectedPlatform(platform as Platform)}
              >
                <div className="flex items-center gap-3">
                  {platform === "android" ? (
                    <Smartphone className="size-6" />
                  ) : (
                    <Apple className="size-6" />
                  )}
                  <div>
                    <div className="font-medium">{platform === "android" ? "Android" : "iOS"}</div>
                    <div className="text-xs text-muted-foreground">
                      {platform === "android"
                        ? "Physical & virtual devices"
                        : "Physical iPhone & iOS Simulator"}
                    </div>
                  </div>
                  <X className="size-4 ml-auto" />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {PROVIDERS.filter((p) => p.platform === platform).map((p) => (
                    <div key={p.id} className="text-xs">
                      <Badge variant="outline" className="mb-1">
                        {p.id}
                      </Badge>
                      <div className="text-muted-foreground">{p.status}</div>
                    </div>
                  ))}
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedPlatform && (
        <>
          {/* Providers for selected platform */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {selectedPlatform === "android" ? "Android" : "iOS"} Providers
              </CardTitle>
              <CardDescription>
                Available providers for {selectedPlatform.toUpperCase()}.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {PROVIDERS.filter((p) => p.platform === selectedPlatform).map((provider) => (
                  <ProviderCard key={provider.id} provider={provider} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Enrolled Devices */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">Enrolled Devices</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
                <DeviceRow
                  device={{
                    name: "Redmi A5",
                    provider: "android-physical",
                    serial: "redmi-a5-usb",
                    model: "Redmi A5",
                    platform_version: "15",
                    status: "ready",
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                No devices enrolled for {selectedPlatform.toUpperCase()}. Use the provider cards
                above to enroll a device.
              </p>
            </CardContent>
          </Card>

          {/* Sessions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">Active Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptySection
                title="No active sessions"
                description="Enroll a device and start a session to begin live screen streaming and remote control."
              />
            </CardContent>
          </Card>
        </>
      )}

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
                <CardDescription>Platforms</CardDescription>
                <CardTitle className="text-2xl">2</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Android &amp; iOS available
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Providers</CardDescription>
                <CardTitle className="text-2xl">4</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Physical &amp; virtual options
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Devices</CardDescription>
                <CardTitle className="text-2xl">0 enrolled</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Enroll a device to begin
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Architecture</CardTitle>
              <CardDescription>Provider-based multi-platform device management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 text-green-600" />
                <div>
                  <div className="font-medium">android-physical</div>
                  <div className="text-xs text-muted-foreground">
                    ADB bridge on owner Mac (implemented)
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4 text-amber-600" />
                <div>
                  <div className="font-medium">android-virtual</div>
                  <div className="text-xs text-muted-foreground">
                    Requires Android virtualization host (not available on USD 0)
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-4 text-amber-600" />
                <div>
                  <div className="font-medium">ios-physical</div>
                  <div className="text-xs text-muted-foreground">
                    iOS device pairing not yet implemented
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 size-4 text-slate-600" />
                <div>
                  <div className="font-medium">ios-simulator</div>
                  <div className="text-xs text-muted-foreground">
                    Apple Silicon Mac only via vphone-cli (local, not cloud)
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platform-selector">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {PROVIDERS.map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="devices">
          <EmptySection
            title="No devices enrolled"
            description="Select a platform and enroll a device to begin remote management."
          />
        </TabsContent>
        <TabsContent value="sessions">
          <EmptySection
            title="No active sessions"
            description="Enroll a device and start a session to begin remote control."
          />
        </TabsContent>
        <TabsContent value="apps">
          <EmptySection
            title="App inventory unavailable"
            description="Installed apps can be listed after a device reports package metadata."
          />
        </TabsContent>
        <TabsContent value="files">
          <EmptySection
            title="Device files unavailable"
            description="File browsing remains disabled until a device is authenticated and scoped."
          />
        </TabsContent>
        <TabsContent value="automation">
          <EmptySection
            title="Automation is waiting"
            description="Automation controls will be enabled after a live device session and permission checks pass."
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
                <CardTitle className="text-base">Runtime Policy</CardTitle>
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
