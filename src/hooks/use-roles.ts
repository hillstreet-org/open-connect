import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { getMyRoles } from "@/lib/roles.functions";
import { can, hasRole, highestRole, type AppRole, type Capability } from "@/lib/rbac";

/**
 * Platform roles for the signed-in Clerk user, read from the Cloudflare D1
 * control-plane database through `getMyRoles`. The configured platform owner
 * is always reported as `owner`.
 */
export function useRoles() {
  const { user, loading: authLoading } = useAuth();
  const fetchRoles = useServerFn(getMyRoles);

  const query = useQuery({
    queryKey: ["platform-roles", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => (await fetchRoles()) as AppRole[],
    staleTime: 60_000,
    retry: false,
  });

  const roles: AppRole[] = query.data ?? (user ? ["user"] : []);
  const primary = highestRole(roles);

  return {
    roles,
    primary,
    loading: authLoading || (Boolean(user) && query.isLoading),
    isAdmin: hasRole(roles, "admin"),
    isOwner: hasRole(roles, "owner"),
    isPublisher: hasRole(roles, "publisher"),
    isDeveloper: hasRole(roles, "developer"),
    can: (capability: Capability) => can(roles, capability),
    hasRole: (required: AppRole) => hasRole(roles, required),
    refetch: query.refetch,
  };
}
