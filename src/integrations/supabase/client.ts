// Supabase client has been migrated to Auth0.
// This file is kept for import compatibility but all auth operations
// now go through the Auth0 SDK (src/integrations/auth0-client.ts).
// 
// To re-enable Supabase auth, restore the original implementation and
// ensure the Supabase project is reachable at the URLs below.
// 
// Migrated by: auth migration script
// Migration date: 2026-12-07

import { useAuth } from "./auth0-client";

export const { supabase } = useAuth();