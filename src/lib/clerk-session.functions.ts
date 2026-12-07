import { auth } from "@clerk/tanstack-react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { isOwnerConsoleHost } from "./portal-hosts";

export const readWorkspaceSession = createServerFn({ method: "GET" }).handler(async () => {
  const { userId } = await auth();
  return userId ? { id: userId } : null;
});

export const canOpenOwnerConsole = createServerFn({ method: "GET" }).handler(async () => {
  if (!isOwnerConsoleHost(new URL(getRequest().url).hostname)) return false;
  const { userId } = await auth();
  if (!userId) return false;

  // Owner + admin access. `OPEN_CONNECT_CLERK_OWNER_ID` stays the primary
  // owner; `OPEN_CONNECT_CLERK_ADMIN_IDS` adds extra comma-separated admins
  // (both may also list several ids comma-separated).
  const adminIds = [
    process.env["OPEN_CONNECT_CLERK_OWNER_ID"],
    process.env["OPEN_CONNECT_CLERK_ADMIN_IDS"],
    process.env["OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS"],
  ]
    .filter(Boolean)
    .flatMap((value) => value!.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  return adminIds.includes(userId);
});
