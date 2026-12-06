// Canonical open-platform identity for open-connect.site. These are public values.
// Both browser sessions and server verification must target this same project.
export const PLATFORM_SUPABASE_URL = "https://huadtiuuoiriqrjpjxhr.supabase.co";
export const PLATFORM_SUPABASE_PUBLIC_KEY = "sb_publishable_jeB9NRim_LnKQVHQDeqR1w_qcZlY0BR";

// Auth0 configuration (migrated auth path; Supabase retained for data/legacy imports)
export const PLATFORM_AUTH_DOMAIN = import.meta.env["VITE_AUTH_DOMAIN"] ?? "";
export const PLATFORM_AUTH_CLIENT_ID = import.meta.env["VITE_AUTH_CLIENT_ID"] ?? "";
export const PLATFORM_AUTH_AUDIENCE = import.meta.env["VITE_AUTH_AUDIENCE"] ?? "";
