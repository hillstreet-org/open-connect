import { useAuth as useClerkAuth, useClerk, useUser } from "@clerk/tanstack-react-start";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, ChevronDown, FileCode, KeyRound, LogOut, Settings } from "lucide-react";
import { toast } from "sonner";
import { getMyRoles } from "@/lib/roles.functions";
import { hasRole, highestRole, roleLabel } from "@/lib/rbac";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function initials(name: string, email: string) {
  const base = (name || email || "U").trim();
  const parts = base.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return base.slice(0, 2).toUpperCase();
}

function AccountMenuItems({ showAdmin, onSignOut }: { showAdmin: boolean; onSignOut: () => void }) {
  return (
    <>
      {showAdmin ? (
        <DropdownMenuItem asChild>
          <a href="https://admin.open-connect.site/admin" className="cursor-pointer">
            <Building2 className="mr-2 size-4" />
            Owner console
          </a>
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuItem asChild>
        <Link to="/integrations" search={{ section: "api-key" }} className="cursor-pointer">
          <KeyRound className="mr-2 size-4" />
          Developer
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/settings" className="cursor-pointer">
          <Settings className="mr-2 size-4" />
          Settings
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/guides">
          <FileCode /> Help & documentation
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className="cursor-pointer text-destructive focus:text-destructive"
        onSelect={(e) => {
          e.preventDefault();
          onSignOut();
        }}
      >
        <LogOut className="mr-2 size-4" />
        Sign out
      </DropdownMenuItem>
    </>
  );
}

export function BrandLogo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Open-Connect home">
      <span className="flex size-8 items-center justify-center shadow-glow">
        <img
          src="/open-connect-logo.webp"
          alt="Open-Connect logo"
          className="block size-8 object-contain"
        />
      </span>
      <span className="font-display text-base font-semibold tracking-tight">Open-Connect</span>
    </Link>
  );
}

export function UserMenu({ sidebar = false }: { sidebar?: boolean }) {
  const { user, isLoaded } = useUser();
  const { sessionId } = useClerkAuth();
  const { signOut } = useClerk();
  const roles = useQuery({
    queryKey: ["clerk-menu-roles", user?.id, sessionId],
    enabled: Boolean(user && sessionId),
    queryFn: () => getMyRoles(),
    retry: false,
  });
  const primary = highestRole(roles.data ?? []);
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const displayName = user?.fullName || user?.username || email.split("@")[0] || "Account";
  const avatarUrl = user?.imageUrl;

  if (!isLoaded) return null;

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link reloadDocument to="/auth">
            Sign in
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link reloadDocument to="/auth" search={{ mode: "signup" }}>
            Get started
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={
            sidebar
              ? "h-auto w-full justify-start gap-2 rounded-lg p-1 text-left"
              : "relative h-10 gap-1.5 rounded-full px-1.5 pr-2"
          }
          aria-label="Account menu"
        >
          <Avatar className="size-9 border border-border/70">
            {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
            <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
              {initials(displayName, email)}
            </AvatarFallback>
          </Avatar>
          {sidebar ? (
            <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-xs font-medium">{displayName}</span>
              <span className="block truncate text-[10px] text-muted-foreground">
                {roleLabel(primary)}
              </span>
            </span>
          ) : null}
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={sidebar ? "top" : "bottom"}
        align={sidebar ? "start" : "end"}
        className="w-64 max-w-[calc(100vw-2rem)]"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="size-9 border border-border/70">
              {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
              <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                {initials(displayName, email)}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-medium leading-none">{displayName}</span>
              <span className="truncate text-xs leading-none text-muted-foreground">{email}</span>
              <span className="text-[10px] uppercase tracking-wide text-primary">
                {roleLabel(primary)}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <AccountMenuItems
          showAdmin={hasRole(roles.data ?? [], "owner") || hasRole(roles.data ?? [], "admin")}
          onSignOut={() => {
            void signOut({ redirectUrl: "/sign-in" }).catch(() =>
              toast.error("Could not sign out. Please try again."),
            );
          }}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ProfileAvatarBadge({
  name,
  email,
  avatarUrl,
}: {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
}) {
  const label = name || email || "U";
  return (
    <Avatar className="size-10 border border-border/70">
      {avatarUrl ? <AvatarImage src={avatarUrl} alt={label} /> : null}
      <AvatarFallback className="bg-primary/15 text-sm font-semibold text-primary">
        {initials(name || "", email || "")}
      </AvatarFallback>
    </Avatar>
  );
}
