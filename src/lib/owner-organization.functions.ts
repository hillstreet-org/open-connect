import { createServerFn } from "@tanstack/react-start";

export const getOwnerOrganizationPreview = createServerFn({ method: "GET" }).handler(async () => {
  const { readOwnerOrganizationPreview } = await import("./owner-organization.server");
  return readOwnerOrganizationPreview();
});
