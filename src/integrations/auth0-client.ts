import { useCallback, useEffect, useRef, useState } from "react";
import { createAuth0Client, type Auth0Client } from "@auth0/auth0-spa-js";

const AUTH0_DOMAIN = import.meta.env["VITE_AUTH_DOMAIN"] ?? "dev-yd7je5twh6ug2h5v.us.auth0.com";
const AUTH0_CLIENT_ID =
  import.meta.env["VITE_AUTH_CLIENT_ID"] ?? "PPaN2Sm8hIpsRD0E6NbiGpVS2m8nqpl1";
const AUTH0_AUDIENCE =
  import.meta.env["VITE_AUTH_AUDIENCE"] ?? `https://dev-yd7je5twh6ug2h5v.us.auth0.com/api/v2/`;

export interface Auth0Session {
  user: { email?: string; name?: string; sub?: string } | undefined;
}

export interface UseAuthResult {
  isLoading: boolean;
  isAuthenticated: boolean;
  session: Auth0Session | null;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  loginWithPopup: (provider?: string) => Promise<void>;
  loginWithRedirect: (provider?: string) => Promise<void>;
  logout: () => Promise<void>;
  getSession: () => Promise<{ data: { session: Auth0Session | null } }>;
}

/**
 * Minimal Auth0 React hook backed by @auth0/auth0-spa-js.
 * Email/password and social login are handled by Auth0 Universal Login;
 * loginWithPassword redirects to Auth0 with login_hint, falling back to
 * Universal Login since SPA apps must not use password grant directly.
 */
export function useAuth(): UseAuthResult {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [session, setSession] = useState<Auth0Session | null>(null);
  const clientRef = useRef<Auth0Client | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        if (!AUTH0_DOMAIN || !AUTH0_CLIENT_ID) {
          throw new Error("Missing Auth0 configuration");
        }
        const client = await createAuth0Client({
          domain: AUTH0_DOMAIN,
          clientId: AUTH0_CLIENT_ID,
          authorizationParams: {
            redirect_uri: window.location.origin,
            audience: AUTH0_AUDIENCE || `https://${AUTH0_DOMAIN}/api/v2/`,
          },
        });
        if (cancelled) return;
        clientRef.current = client;

        // Handle redirect callback if returning from Auth0
        if (window.location.search.includes("code=") || window.location.search.includes("state=")) {
          try {
            await client.handleRedirectCallback();
          } catch {
            // ignore callback errors; still check auth state
          }
        }

        const authed = await client.isAuthenticated();
        const user = await client.getUser();
        if (cancelled) return;
        setIsAuthenticated(authed);
        setSession(authed ? { user: user as Auth0Session["user"] } : null);
      } catch (err) {
        console.error("[Auth0] init failed", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const loginWithPassword = useCallback(async (email: string, _password: string) => {
    const client = clientRef.current;
    if (!client) throw new Error("Auth0 not ready");
    await client.loginWithRedirect({
      authorizationParams: { login_hint: email, prompt: "login" },
    });
  }, []);

  const loginWithPopup = useCallback(async (provider?: string) => {
    const client = clientRef.current;
    if (!client) throw new Error("Auth0 not ready");
    await client.loginWithPopup(
      provider ? { authorizationParams: { connection: provider } } : undefined,
    );
    const authed = await client.isAuthenticated();
    const user = await client.getUser();
    setIsAuthenticated(authed);
    setSession(authed ? { user: user as Auth0Session["user"] } : null);
  }, []);

  const loginWithRedirect = useCallback(async (provider?: string) => {
    const client = clientRef.current;
    if (!client) throw new Error("Auth0 not ready");
    await client.loginWithRedirect(
      provider ? { authorizationParams: { connection: provider } } : undefined,
    );
  }, []);

  const logout = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    await client.logout({ logoutParams: { returnTo: window.location.origin } });
    setIsAuthenticated(false);
    setSession(null);
  }, []);

  const getSession = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return { data: { session: null } };
    const authed = await client.isAuthenticated();
    const user = await client.getUser();
    return {
      data: { session: authed ? ({ user: user as Auth0Session["user"] } as Auth0Session) : null },
    };
  }, []);

  return {
    isLoading,
    isAuthenticated,
    session,
    loginWithPassword,
    loginWithPopup,
    loginWithRedirect,
    logout,
    getSession,
  };
}
