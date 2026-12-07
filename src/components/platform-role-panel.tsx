import { useAuth } from "@clerk/tanstack-react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ALL_ROLES, roleLabel, type AppRole } from "@/lib/rbac";
import { assignRole, listRoleAssignments } from "@/lib/roles.functions";

export function PlatformRolePanel() {
  const { sessionId } = useAuth();
  const queryKey = ["clerk-platform-role-assignments", sessionId];
  const queryClient = useQueryClient();
  const list = useServerFn(listRoleAssignments);
  const assign = useServerFn(assignRole);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AppRole>("user");

  const assignments = useQuery({
    queryKey,
    queryFn: () => list(),
    enabled: Boolean(sessionId),
    retry: false,
  });

  const save = useMutation({
    mutationFn: () => assign({ data: { email: email.trim(), role } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey });
      setEmail("");
      setRole("user");
      toast.success("Platform role saved");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save role"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform roles</CardTitle>
        <CardDescription>
          Assign a role to a verified Clerk account. Choose Member to remove elevated access.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <form
          className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (sessionId && email.trim() && !save.isPending) save.mutate();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="platform-role-email">Account email</Label>
            <Input
              id="platform-role-email"
              type="email"
              autoComplete="off"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="platform-role-value">Role</Label>
            <select
              id="platform-role-value"
              className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              value={role}
              onChange={(event) => setRole(event.target.value as AppRole)}
            >
              {ALL_ROLES.map((value) => (
                <option key={value} value={value}>
                  {roleLabel(value)}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={!sessionId || !email.trim() || save.isPending}>
            {save.isPending ? "Saving…" : "Save role"}
          </Button>
        </form>
        {assignments.isError ? (
          <div className="flex items-center gap-3" role="status">
            <p className="text-sm text-muted-foreground">Could not load role assignments.</p>
            <Button variant="outline" size="sm" onClick={() => void assignments.refetch()}>
              Retry
            </Button>
          </div>
        ) : assignments.isPending ? (
          <p className="text-sm text-muted-foreground" role="status">
            Loading role assignments…
          </p>
        ) : assignments.data?.length ? (
          <ul className="divide-y rounded-md border">
            {assignments.data.map((assignment) => (
              <li key={assignment.id} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="min-w-0 break-all text-sm">
                  {assignment.email || assignment.user_id}
                </span>
                <Badge variant="secondary">{roleLabel(assignment.role)}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No platform role assignments yet.</p>
        )}
      </CardContent>
    </Card>
  );
}
