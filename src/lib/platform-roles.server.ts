import { auth, clerkClient } from "@clerk/tanstack-react-start/server";
import { getRequest } from "@tanstack/react-start/server";
import { isConsoleAdmin, primaryOwnerId } from "./console-admins";
import { isOwnerConsoleHost } from "./portal-hosts";
import type { AppRole } from "./rbac";
import { getRuntimeBinding } from "./runtime-env.server";

type RoleRow = {
  id: string;
  user_id: string;
  role: "user" | "developer" | "admin";
  created_at: string;
};

type Statement = {
  bind(...values: string[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};

function roleDatabase() {
  const db = getRuntimeBinding("OPEN_CONNECT_CONTROL_DB") as
    { prepare(query: string): Statement } | undefined;
  if (!db) throw new Error("Platform role database is unavailable");
  return db;
}

function ownerId() {
  const id = primaryOwnerId();
  if (!id) throw new Error("Platform owner is not configured");
  return id;
}

async function signedInUserId() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  return userId;
}

export async function readMyPlatformRoles(): Promise<AppRole[]> {
  const userId = await signedInUserId();
  if (userId === ownerId()) return ["owner"];
  if (isConsoleAdmin(userId)) return ["admin"];
  const db = roleDatabase();
  const row = await db
    .prepare("SELECT role FROM platform_role_assignments WHERE user_id = ?")
    .bind(userId)
    .first<Pick<RoleRow, "role">>();
  return [row?.role ?? "user"];
}

export async function requirePlatformOwner() {
  const { hostname } = new URL(getRequest().url);
  if (!isOwnerConsoleHost(hostname)) {
    throw new Error("Forbidden: use the owner console");
  }
  const userId = await signedInUserId();
  if (!isConsoleAdmin(userId)) throw new Error("Forbidden: owner/admin required");
  return userId;
}

export async function readPlatformRoleAssignments() {
  await requirePlatformOwner();
  const db = roleDatabase();
  const client = await clerkClient();
  const { results } = await db
    .prepare(
      "SELECT id, user_id, role, created_at FROM platform_role_assignments ORDER BY created_at DESC LIMIT 200",
    )
    .all<RoleRow>();
  const emails = new Map<string, string>();
  for (let offset = 0; offset < results.length; offset += 100) {
    const ids = results.slice(offset, offset + 100).map((row) => row.user_id);
    const { data } = await client.users.getUserList({ userId: ids, limit: ids.length });
    for (const user of data) {
      const primary = user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId);
      emails.set(user.id, primary?.emailAddress ?? "");
    }
  }
  return results.map((row) => ({ ...row, email: emails.get(row.user_id) ?? "" }));
}

export async function writePlatformRole(email: string, role: RoleRow["role"]) {
  await requirePlatformOwner();
  const client = await clerkClient();
  const { data } = await client.users.getUserList({ emailAddress: [email], limit: 2 });
  const candidates = data.filter((user) =>
    user.emailAddresses.some(
      (address) =>
        address.id === user.primaryEmailAddressId &&
        address.emailAddress.toLowerCase() === email &&
        address.verification?.status === "verified",
    ),
  );
  const user = candidates[0];
  if (candidates.length !== 1 || !user)
    throw new Error("A unique verified Clerk account is required");
  if (user.id === ownerId()) throw new Error("The configured owner role cannot be changed");

  const db = roleDatabase();
  const row = await db
    .prepare(
      `INSERT INTO platform_role_assignments (id, user_id, role, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET role = excluded.role
       RETURNING id, user_id, role, created_at`,
    )
    .bind(crypto.randomUUID(), user.id, role, new Date().toISOString())
    .first<RoleRow>();
  if (!row) throw new Error("Role assignment was not saved");
  return { ...row, email };
}

export async function deletePlatformRole(userId: string, role: RoleRow["role"]) {
  await requirePlatformOwner();
  if (userId === ownerId()) throw new Error("The configured owner role cannot be changed");
  const db = roleDatabase();
  await db
    .prepare("DELETE FROM platform_role_assignments WHERE user_id = ? AND role = ?")
    .bind(userId, role)
    .run();
  return { ok: true };
}
