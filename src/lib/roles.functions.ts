import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const role = z.enum(["user", "developer", "admin"]);

export const getMyRoles = createServerFn({ method: "GET" }).handler(async () => {
  const { readMyPlatformRoles } = await import("./platform-roles.server");
  return readMyPlatformRoles();
});

export const listRoleAssignments = createServerFn({ method: "GET" }).handler(async () => {
  const { readPlatformRoleAssignments } = await import("./platform-roles.server");
  return readPlatformRoleAssignments();
});

export const assignRole = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ email: z.string().trim().toLowerCase().email(), role }).parse(input),
  )
  .handler(async ({ data }) => {
    const { writePlatformRole } = await import("./platform-roles.server");
    return writePlatformRole(data.email, data.role);
  });

export const revokeRole = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({ user_id: z.string().trim().min(1), role }).parse(input))
  .handler(async ({ data }) => {
    const { deletePlatformRole } = await import("./platform-roles.server");
    return deletePlatformRole(data.user_id, data.role);
  });
