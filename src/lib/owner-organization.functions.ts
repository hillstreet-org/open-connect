import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getOwnerOrganizationPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { readOwnerOrganizationPreview } = await import("./owner-organization.server");
  return readOwnerOrganizationPreview();
});

export const createOwnerOrganizationPreviewGroup = createServerFn({ method: "POST" })
  .validator((value: unknown) => z.object({ name: z.string().trim().min(1) }).parse(value))
  .handler(async ({ data }) => {
    const { createOwnerOrganizationPreviewGroup: createGroup } = await import(
      "./owner-organization.server"
    );
    return createGroup(data.name);
  });
