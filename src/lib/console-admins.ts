/**
 * Shared owner-console authorization. Clerk is authoritative; this module only
 * maps which Clerk user ids are platform owner/admins from environment config.
 *
 * `OPEN_CONNECT_CLERK_OWNER_ID`    — primary owner id (may hold several,
 *                                    comma-separated).
 * `OPEN_CONNECT_CLERK_ADMIN_IDS`   — extra comma-separated admin ids.
 * `OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS` — alias for extra admin ids.
 */
function commaSeparatedIds(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export function consoleAdminIds(): string[] {
  return [
    ...commaSeparatedIds(process.env["OPEN_CONNECT_CLERK_OWNER_ID"]),
    ...commaSeparatedIds(process.env["OPEN_CONNECT_CLERK_ADMIN_IDS"]),
    ...commaSeparatedIds(process.env["OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS"]),
  ];
}

export function isConsoleAdmin(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return consoleAdminIds().includes(userId);
}

/** Primary owner id: first id in `OPEN_CONNECT_CLERK_OWNER_ID`. */
export function primaryOwnerId(): string | null {
  const [first] = commaSeparatedIds(process.env["OPEN_CONNECT_CLERK_OWNER_ID"]);
  return first ?? null;
}
