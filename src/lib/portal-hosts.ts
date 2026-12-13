export function isPublicOpenConnectHost(hostname: string): boolean {
  return (
    hostname === "open-connect.site" ||
    hostname === "www.open-connect.site" ||
    hostname === "app.open-connect.site"
  );
}

const ADMIN_HOST = "admin.open-connect.site";

/**
 * Resolve a post-login destination to this site's own host. Accepts a
 * same-site relative path or an absolute URL on a known Open Connect host;
 * anything external, protocol-relative, or pointing back at an auth page
 * (loop risk) is rejected so callers fall back to the host default.
 */
function safeDestination(hostname: string, redirectUrl?: string | null): string | null {
  if (!redirectUrl) return null;
  const baseHost =
    hostname === ADMIN_HOST
      ? ADMIN_HOST
      : hostname === "app.open-connect.site"
        ? "app.open-connect.site"
        : "open-connect.site";
  let path: string;
  let parsed: URL;
  if (redirectUrl.startsWith("/") && !redirectUrl.startsWith("//")) {
    try {
      parsed = new URL(redirectUrl, "https://placeholder.invalid");
      path = parsed.pathname + parsed.search + parsed.hash;
    } catch {
      return null;
    }
  } else {
    try {
      parsed = new URL(redirectUrl);
      if (
        parsed.hostname !== "open-connect.site" &&
        parsed.hostname !== "www.open-connect.site" &&
        parsed.hostname !== "app.open-connect.site" &&
        parsed.hostname !== ADMIN_HOST
      ) {
        return null;
      }
      path = parsed.pathname + parsed.search + parsed.hash;
    } catch {
      return null;
    }
  }
  if (
    path.startsWith("/sign-in") ||
    path.startsWith("/sign-up") ||
    path === "/auth" ||
    path.startsWith("/auth?")
  ) {
    return null;
  }
  // Assign components instead of reparsing the path as a URL reference:
  // a normalized path like "//evil.example/phish" must stay a path on this
  // host, never become a protocol-relative external authority.
  const target = new URL(`https://${baseHost}`);
  target.pathname = path.split(/[?#]/)[0] ?? "/";
  target.search = parsed.search;
  target.hash = parsed.hash;
  if (target.origin !== `https://${baseHost}`) return null;
  return target.toString();
}

export function clerkPortalUrl(
  hostname: string,
  signup = false,
  redirectUrl?: string | null,
): string | null {
  const admin = hostname === ADMIN_HOST;
  if (!admin && !isPublicOpenConnectHost(hostname)) return null;

  const destination = new URL(
    signup && !admin ? "/sign-up" : "/sign-in",
    "https://accounts.open-connect.site",
  );
  const fallback = admin
    ? "https://admin.open-connect.site/admin"
    : hostname === "app.open-connect.site"
      ? "https://app.open-connect.site/dashboard"
      : "https://open-connect.site/dashboard";
  destination.searchParams.set("redirect_url", safeDestination(hostname, redirectUrl) ?? fallback);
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
