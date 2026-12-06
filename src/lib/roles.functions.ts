import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  deletePlatformRole,
  readMyPlatformRoles,
  readPlatformRoleAssignments,
  writePlatformRole,
} from "./platform-roles.server";

const role = z.enum(["user", "developer", "admin"]);

export const getMyRoles = createServerFn({ method: "GET" }).handler(readMyPlatformRoles);

export const listRoleAssignments = createServerFn({ method: "GET" }).handler(
  readPlatformRoleAssignments,
);

export const assignRole = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ email: z.string().trim().toLowerCase().email(), role }).parse(input),
  )
  .handler(({ data }) => writePlatformRole(data.email, data.role));

export const revokeRole = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ user_id: z.string().trim().min(1), role }).parse(input),
  )
  .handler(({ data }) => deletePlatformRole(data.user_id, data.role));
