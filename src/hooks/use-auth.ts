import { useUser } from "@clerk/tanstack-react-start";

/**
 * Clerk-backed auth hook.
 *
 * Clerk is the authoritative identity provider. This shim keeps the legacy
 * `{ user, loading }` surface that existing components consume
 * (`user.id`, `user.email`, `user.user_metadata`), normalized from the
 * Clerk user object. Supabase Auth is no longer involved.
 */
export interface AuthUser {
  id: string;
  email: string;
  is_anonymous: boolean;
  user_metadata: {
    display_name: string | undefined;
    avatar_url: string | undefined;
    [key: string]: unknown;
  };
}

export function useAuth() {
  const { user: clerkUser, isLoaded } = useUser();
  const savedAvatar = clerkUser?.unsafeMetadata?.["avatar_url"];
  const avatarUrl =
    typeof savedAvatar === "string"
      ? savedAvatar
      : savedAvatar === null
        ? undefined
        : clerkUser?.imageUrl;

  const user: AuthUser | null = clerkUser
    ? {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
        is_anonymous: false,
        user_metadata: {
          display_name:
            (clerkUser.unsafeMetadata?.["display_name"] as string | undefined) ??
            clerkUser.fullName ??
            undefined,
          avatar_url: avatarUrl || undefined,
        },
      }
    : null;

  return { user, loading: !isLoaded };
}
