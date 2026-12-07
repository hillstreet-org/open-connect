/**
 * @deprecated Clerk is the authoritative identity provider. Import
 * `requireClerkAuth` from `@/integrations/clerk/auth-middleware` instead.
 * This shim remains only so any missed import keeps working.
 */
export { requireClerkAuth as requireSupabaseAuth } from "@/integrations/clerk/auth-middleware";
