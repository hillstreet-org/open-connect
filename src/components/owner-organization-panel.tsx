import { useAuth } from "@clerk/tanstack-react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { OrganizationPanel } from "@/components/organization-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createOwnerOrganizationPreviewGroup,
  getOwnerOrganizationPreview,
} from "@/lib/owner-organization.functions";

export function OwnerOrganizationPanel() {
  const { sessionId } = useAuth();
  const load = useServerFn(getOwnerOrganizationPreview);
  const createGroup = useServerFn(createOwnerOrganizationPreviewGroup);
  const [groupName, setGroupName] = useState("");
  const queryClient = useQueryClient();
  const queryKey = ["owner-organization-preview", sessionId];
  const preview = useQuery({
    queryKey,
    queryFn: () => load(),
    enabled: Boolean(sessionId),
    retry: false,
  });

  const creation = useMutation({
    mutationFn: () => createGroup({ data: { name: groupName } }),
    onSuccess: async () => {
      setGroupName("");
      await queryClient.invalidateQueries({ queryKey });
    },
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
          Cloudflare staging data. Counts include records imported so far and changes made here.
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
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (groupName.trim() && !creation.isPending) creation.mutate();
              }}
            >
              <div className="min-w-48 flex-1 space-y-2">
                <Label htmlFor="preview-group-name">Group name</Label>
                <Input
                  id="preview-group-name"
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={!groupName.trim() || creation.isPending}>
                {creation.isPending ? "Creating…" : "Create group"}
              </Button>
            </form>
            {creation.isError ? (
              <p role="alert" className="text-sm text-destructive">
                {creation.error.message}
              </p>
            ) : null}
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
