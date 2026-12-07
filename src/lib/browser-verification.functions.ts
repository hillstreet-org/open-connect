import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireClerkAuth } from "@/integrations/clerk/auth-middleware";
import { browserPreferences, verificationInput } from "./browser-verification";
export const getGlobalBrowserAutomation = createServerFn({ method: "GET" })
  .middleware([requireClerkAuth])
  .handler(async ({ context }) =>
    (await import("./browser-verification.server")).globalBrowserStatus(context.userId),
  );
export const configureGlobalBrowserAutomation = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator(browserPreferences)
  .handler(async ({ data, context }) =>
    (await import("./browser-verification.server")).saveBrowserPreferences(context.userId, data),
  );
export const startBrowserVerification = createServerFn({ method: "POST" })
  .middleware([requireClerkAuth])
  .validator(verificationInput)
  .handler(async ({ data, context }) =>
    (await import("./browser-verification.server")).beginVerification(context.userId, data),
  );
export const getBrowserVerification = createServerFn({ method: "GET" })
  .middleware([requireClerkAuth])
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) =>
    (await import("./browser-verification.server")).readVerification(context.userId, data.id),
  );
