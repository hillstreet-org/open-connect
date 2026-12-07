export function isPublicOpenConnectHost(hostname: string): boolean {
  return hostname === "open-connect.site" || hostname === "www.open-connect.site";
}

export function clerkPortalUrl(hostname: string, signup = false): string | null {
  const admin = hostname === "admin.open-connect.site";
  if (!admin && !isPublicOpenConnectHost(hostname)) return null;

  const destination = new URL(
    signup && !admin ? "/sign-up" : "/sign-in",
    "https://accounts.open-connect.site",
  );
  destination.searchParams.set(
    "redirect_url",
    admin ? "https://admin.open-connect.site/admin" : "https://open-connect.site/dashboard",
  );
  return destination.toString();
}

export function isOwnerConsoleHost(hostname: string): boolean {
  return [
    "admin.open-connect.site",
    "dev.open-connect.site",
    "localhost",
    "127.0.0.1",
    "[::1]",
  ].includes(hostname);
}
