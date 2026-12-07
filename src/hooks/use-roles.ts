import { useUser } from "@clerk/tanstack-react-start";
import { can, hasRole, highestRole, type AppRole, type Capability } from "@/lib/rbac";

const VALID_ROLES: AppRole[] = ["user", "developer", "publisher", "admin", "owner"];

/**
 * Platform roles come from Clerk, the authoritative identity provider:
 * `public_metadata.role` on the user, plus organization membership
 * (`org:admin` grants the platform `admin` role). Supabase `user_roles`
 * is no longer consulted.
 */
export function useRoles() {
  const { user, isLoaded } = useUser();

  const roles: AppRole[] = [];
  if (user) {
    const metaRole = user.publicMetadata?.["role"];
    if (typeof metaRole === "string" && (VALID_ROLES as string[]).includes(metaRole)) {
      roles.push(metaRole as AppRole);
    }
    const orgRoles = user.organizationMemberships ?? [];
    if (orgRoles.some((m) => m.role === "org:admin")) roles.push("admin");
    if (!roles.length) roles.push("user");
  }

  const primary = highestRole(roles);

  return {
    roles,
    primary,
    loading: !isLoaded,
    isAdmin: hasRole(roles, "admin"),
    isOwner: hasRole(roles, "owner"),
    isPublisher: hasRole(roles, "publisher"),
    isDeveloper: hasRole(roles, "developer"),
    can: (capability: Capability) => can(roles, capability),
    hasRole: (required: AppRole) => hasRole(roles, required),
  };
}
