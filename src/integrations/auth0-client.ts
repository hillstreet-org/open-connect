import { createClient } from "@lovable.dev/cloud-auth-js";

const AUTH0_DOMAIN = import.meta.env.VITE_AUTH_DOMAIN;
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH_CLIENT_ID;
const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH_AUDIENCE;

if (!AUTH0_DOMAIN || !AUTH0_CLIENT_ID) {
  console.error(
    "[Auth0] Missing environment variables: VITE_AUTH_DOMAIN and VITE_AUTH_CLIENT_ID are required",
  );
  throw new Error("Missing Auth0 configuration");
}

export const useAuth = createClient({
  domain: AUTH0_DOMAIN,
  clientId: AUTH0_CLIENT_ID,
  audience: AUTH0_AUDIENCE || `https://${AUTH0_DOMAIN}/api/v2/`,
});
