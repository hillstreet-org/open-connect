import { useAuth } from "@clerk/tanstack-react-start";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { OrganizationPanel } from "@/components/organization-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getOwnerOrganizationPreview } from "@/lib/owner-organization.functions";

export function OwnerOrganizationPanel() {
  const { sessionId } = useAuth();
  const load = useServerFn(getOwnerOrganizationPreview);
  const preview = useQuery({
    queryKey: ["owner-organization-preview", sessionId],
    queryFn: () => load(),
    enabled: Boolean(sessionId),
    retry: false,
  });

  if (preview.isPending) {
    return <p role="status">Loading organization…</p>;
  }
  if (preview.isError) {
    return (
      <div className="flex flex-wrap items-center gap-3" role="status">
        <p>Could not load the organization.</p>
        <Button variant="outline" size="sm" onClick={() => void preview.refetch()}>
          Retry
        </Button>
      </div>
    );
  }
  if (!preview.data) return <OrganizationPanel />;

  const data = preview.data;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{data.organization?.name ?? "Organization"}</CardTitle>
        <CardDescription>
          Read-only Cloudflare staging data. Counts reflect the records imported so far.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.organization && data.summary && data.groups ? (
          <>
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt>Members</dt>
                <dd className="font-semibold">{data.summary.member_count}</dd>
              </div>
              <div>
                <dt>Groups</dt>
                <dd className="font-semibold">{data.groups.length}</dd>
              </div>
              <div>
                <dt>Pending invitations</dt>
                <dd className="font-semibold">{data.summary.pending_invitation_count}</dd>
              </div>
            </dl>
            {data.groups.length > 0 && (
              <ul className="divide-y rounded-md border">
                {data.groups.map((group) => (
                  <li key={group.id} className="flex justify-between gap-3 px-3 py-2 text-sm">
                    <span>{group.name}</span>
                    <span className="text-muted-foreground">{group.member_count} members</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No organization has been imported.</p>
        )}
      </CardContent>
    </Card>
  );
}
