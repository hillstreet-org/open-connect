/**
 * Legacy stub from the original scaffold.
 * Open-Connect uses Auth0 + Cloudflare for authentication (email, GitHub, Google).
 * Do not route production sign-in through Supabase or third-party cloud builders.
 *
 * @deprecated Use `useAuth` from `@/integrations/auth0-client`.
 */

type SignInOptions = {
  redirect_uri?: string;
  extraParams?: Record<string, string>;
};

/**
 * Compatibility surface. Sign-in is handled by Auth0; this no longer calls
 * `supabase.auth.signInWithOAuth`. Kept only so legacy imports don't break.
 */
export const lovable = {
  auth: {
    signInWithOAuth: async (
      provider: "google" | "github",
      _opts?: SignInOptions,
    ): Promise<{ error: null; redirected: false }> => {
      void provider;
      return { error: null, redirected: false };
    },
  },
};
