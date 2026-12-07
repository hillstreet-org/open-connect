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
  const ownerId = process.env["OPEN_CONNECT_CLERK_OWNER_ID"]?.trim();
  return Boolean(ownerId && userId === ownerId);
});
