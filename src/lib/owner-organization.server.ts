import { requirePlatformOwner } from "./platform-roles.server";
import { getRuntimeBinding } from "./runtime-env.server";

type Organization = { id: string; name: string; slug: string };
type Group = { id: string; name: string; member_count: number };
type Summary = { member_count: number; pending_invitation_count: number };

type Statement = {
  bind(value: string): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
};

export async function readOwnerOrganizationPreview() {
  await requirePlatformOwner();
  if (getRuntimeBinding("OPEN_CONNECT_D1_ORGANIZATION_PREVIEW") !== "true") return null;

  const db = getRuntimeBinding("OPEN_CONNECT_CONTROL_DB") as
    { prepare(query: string): Statement } | undefined;
  if (!db) throw new Error("Organization database is unavailable");

  const organization = await db
    .prepare("SELECT id, name, slug FROM organizations WHERE slug = ?")
    .bind("hillstreet-ph")
    .first<Organization>();
  if (!organization) return { organization: null };

  const [summary, groups] = await Promise.all([
    db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM organization_members WHERE organization_id = o.id) AS member_count,
           (SELECT COUNT(*) FROM organization_invitations
            WHERE organization_id = o.id AND status = 'pending'
            AND datetime(expires_at) > CURRENT_TIMESTAMP) AS pending_invitation_count
         FROM organizations o WHERE id = ?`,
      )
      .bind(organization.id)
      .first<Summary>(),
    db
      .prepare(
        `SELECT g.id, g.name, COUNT(gm.user_id) AS member_count
         FROM organization_groups g
         LEFT JOIN organization_group_members gm
           ON gm.organization_id = g.organization_id AND gm.group_id = g.id
         WHERE g.organization_id = ?
         GROUP BY g.id, g.name
         ORDER BY g.name, g.id`,
      )
      .bind(organization.id)
      .all<Group>(),
  ]);
  if (!summary) throw new Error("Organization snapshot changed while it was loading");
  return { organization, summary, groups: groups.results };
}
