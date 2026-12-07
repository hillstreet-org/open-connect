import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { verifyToken } from "@clerk/backend";
import { auth } from "@clerk/tanstack-react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  PLATFORM_SUPABASE_URL,
  PLATFORM_SUPABASE_PUBLIC_KEY,
} from "@/integrations/supabase/public-config";

/**
 * Server-function auth gate. Clerk is the authoritative identity provider:
 * the session cookie (via `clerkMiddleware` + `auth()`) is tried first,
 * then a Clerk session token in the `Authorization: Bearer` header
 * (verified against Clerk JWKS via `@clerk/backend`).
 *
 * Context keeps the legacy shape handlers consume: `{ supabase, userId,
 * claims }`. The Supabase client carries no user JWT (Clerk has none);
 * it is the anon data client until the data layer moves to Cloudflare D1.
 */
export const requireClerkAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
  let userId: string | null = null;

  try {
    userId = (await auth())?.userId ?? null;
  } catch {
    // No Clerk session in this request context; Bearer fallback below may still authenticate.
  }

  if (!userId) {
    const request = getRequest();
    const authorization = request?.headers?.get("authorization");
    const secretKey = process.env["CLERK_SECRET_KEY"];
    if (secretKey && authorization?.startsWith("Bearer ")) {
      const token = authorization.slice("Bearer ".length);
      if (token && token.split(".").length === 3) {
        try {
          userId = (await verifyToken(token, { secretKey })).sub ?? null;
        } catch {
          userId = null;
        }
      }
    }
  }

  if (!userId) {
    throw new Error("Unauthorized: Sign in required");
  }

  const supabase = createClient<Database>(PLATFORM_SUPABASE_URL, PLATFORM_SUPABASE_PUBLIC_KEY, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });

  return next({
    context: {
      supabase,
      userId,
      claims: { sub: userId },
    },
  });
});
