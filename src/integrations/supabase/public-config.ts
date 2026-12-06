// Auth0 configuration (migrated from Supabase)
// These are set via Cloudflare Pages env vars:
//   VITE_AUTH_DOMAIN, VITE_AUTH_CLIENT_ID, VITE_AUTH_AUDIENCE
//
// Old Supabase values (deleted project, DNS unreachable):
//   PLATFORM_SUPABASE_URL = https://huadtiuuoiriqrjpjxhr.supabase.co
//   PLATFORM_SUPABASE_PUBLIC_KEY = sb_publishable_jeB9NRim_LnKQVHQDeqR1w_qcZlY0BR

// These are intentionally left without defaults so the Vite build fails fast
// if Auth0 env vars are not configured in the deployment environment.
export const PLATFORM_AUTH_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN;
export const PLATFORM_AUTH_CLIENT_ID = import.meta.env.VITE_AUTH_CLIENT_ID;
export const PLATFORM_AUTH_AUDIENCE = import.meta.env.VITE_AUTH_AUDIENCE;
