import { useAuth as useClerkAuth, useUser } from "@clerk/tanstack-react-start";

/**
 * Clerk-backed session hook.
 *
 * Keeps the historical `{ user, loading }` shape used across the app so
 * consumers can migrate off Supabase sessions without changing their call
 * sites. `user.id` is the immutable Clerk user ID.
 */
export type AppUser = {
  id: string;
  email: string;
  user_metadata: Record<string, unknown>;
  is_anonymous: boolean;
  username: string | undefined;
  primaryEmailAddress: { emailAddress: string } | null;
  imageUrl: string | undefined;
  fullName: string | undefined;
};

export function useAuth(): {
  session: null;
  user: AppUser | null;
  loading: boolean;
} {
  const { isLoaded: authLoaded, isSignedIn } = useClerkAuth();
  const { isLoaded: userLoaded, user } = useUser();

  const loading = !authLoaded || !userLoaded;

  let appUser: AppUser | null = null;
  if (isSignedIn && user) {
    const email = user.primaryEmailAddress?.emailAddress ?? "";
    const metadata = (user.publicMetadata ?? {}) as Record<string, unknown>;
    appUser = {
      id: user.id,
      email,
      user_metadata: {
        display_name: user.fullName ?? user.username ?? undefined,
        avatar_url: user.imageUrl,
        ...metadata,
      },
      is_anonymous: false,
      username: user.username ?? undefined,
      primaryEmailAddress: user.primaryEmailAddress
        ? { emailAddress: user.primaryEmailAddress.emailAddress }
        : null,
      imageUrl: user.imageUrl,
      fullName: user.fullName ?? undefined,
    };
  }

  return { session: null, user: appUser, loading };
}
