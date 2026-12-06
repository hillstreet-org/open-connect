import { auth } from "@clerk/tanstack-react-start/server";
import { createServerFn } from "@tanstack/react-start";

export const readWorkspaceSession = createServerFn({ method: "GET" }).handler(async () => {
  const { userId } = await auth();
  return userId ? { id: userId } : null;
});

export const canOpenOwnerConsole = createServerFn({ method: "GET" }).handler(async () => {
  const { userId } = await auth();
  const ownerId = process.env["OPEN_CONNECT_CLERK_OWNER_ID"]?.trim();
  return Boolean(ownerId && userId === ownerId);
});
