# Clerk OAuth setup — Open Connect (dev/prod)

Verified end to end 2026-12-12. This is the current authority for Open Connect
authentication. The Supabase-era sections in `docs/AUTHENTICATION_BLUEPRINT.md`
are legacy for the other applications and no longer describe Open Connect.

No secret values belong in this repository. Client IDs below are public
identifiers (they appear in every browser redirect). Secret custody:
Clerk Dashboard (SSO connections), Google Auth Platform, GitHub developer
settings, and Cloudflare Pages secret environment variables.

## 1. Clerk application, instances, domains

Application: `app_3N73EIZv09E7h9iKIzB38nYxvai` ("Open Connect")

| | Production | Development |
|---|---|---|
| Instance | `ins_3N78dGA2ZrYnLMP5cKNK6gIIBsI` | `ins_3N73ELQitG26Ia9pIeYSOfCwpcS` |
| Primary domain | `open-connect.site` | `dear.civet-6441.lcl.dev` |
| Frontend API | `clerk.open-connect.site` | `dear-civet-6441.clerk.accounts.dev` |
| Publishable key | `pk_live_…` | `pk_test_…` |

Production hostnames: `accounts.open-connect.site` (Clerk portal),
`admin.open-connect.site` (owner console), `mcp.open-connect.site` (MCP
gateway). Subdomains share the Clerk session by default; no satellite
configuration is needed for subdomains. The OAuth audience resource remains
`https://open-connect.site/mcp` — deployed database OAuth functions reject
any other audience; transport URLs use the `mcp.` gateway.

The development instance also lists `open-connect.site` as a satellite domain
(cross-domain session sync). Keep it: preview deployments served from the
Pages domain rely on the dev-instance handshake behaviour verified in §6.

## 2. OAuth providers

### Google — one client for both instances

Web client in Google Cloud project `kobeplay`:
`268823054777-claranuj8iq250i17hd1ln5rmi3f9men.apps.googleusercontent.com`

Authorized redirect URIs (both registered):

- Production: `https://clerk.open-connect.site/v1/oauth_callback`
- Development: `https://dear-civet-6441.clerk.accounts.dev/v1/oauth_callback`

The same client credentials are configured on the Clerk production and
development instances. A Google web client accepts multiple redirect URIs,
so one client serves both instances.

### GitHub — one app per instance

GitHub OAuth apps accept a single callback URL, so production and development
use separate apps owned by `master-kanor`:

| App | Client ID | Callback |
|---|---|---|
| Open Connect (prod) | `Ov23liOMiQLh1976dMws` | `https://clerk.open-connect.site/v1/oauth_callback` |
| Open Connect Dev (`4106501`) | `Ov23licuF1KKbUWwCMUL` | `https://dear-civet-6441.clerk.accounts.dev/v1/oauth_callback` |

## 3. Cloudflare Pages environments

Project `open-connect-app`. Production and preview carry separate Clerk keys;
this separation is load-bearing (a dev secret in production previously caused
`session-token-kid-mismatch` login loops).

| Variable | Production | Preview |
|---|---|---|
| `CLERK_PUBLISHABLE_KEY` | `pk_live_` | `pk_test_` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_` | `pk_test_` |
| `VITE_CLERK_PUBLISHABLE_KEY` | `pk_live_` | `pk_test_` |
| `CLERK_SECRET_KEY` | prod secret (`secret_text`) | dev secret (`secret_text`) |

Bindings are identical in both environments: KV `OC_KV`, D1
`OPEN_CONNECT_CONTROL_DB`, AI `OC_AI`. `secret_text` values are never
returned by the Cloudflare API; presence is proven by a successful deployment
plus working sign-in, per environment.

## 4. Clerk instance settings (kept identical dev/prod)

- Email/password: `min_length` 12, `min_zxcvbn_strength` 0 (the mandated
  owner mailbox password does not meet strength 2; revisit if owners rotate
  to strong passwords), HIBP enforcement on sign-in **enabled** on both
  instances (live-verified 2026-12-12).
- Sign-in strategies: password, `email_code`, `email_link`, passkey, Google,
  GitHub. Sign-up is public.
- Abuse guards: disposable-email domains and email subaddresses blocked.
- Sessions: maximum lifetime 604800s (7 days), multi-session disabled.
- Organizations: enabled, creator role `org:admin`, automatic organization
  creation enabled. Verified-domain default role is `org:member` with
  `domains_enabled=false` — do not raise it to `org:admin`.
- Paths: sign-in `/sign-in`, sign-up `/sign-up`, home `/dashboard`.

## 5. Roles and authorization

Application authorization does **not** read Clerk `public_metadata`. It reads:

- `OPEN_CONNECT_CLERK_OWNER_ID` (first ID = primary owner) and
  `OPEN_CONNECT_CLERK_ADMIN_IDS` / `OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS`
  (`src/lib/console-admins.ts`), enforced by `requirePlatformOwner` in
  `src/lib/platform-roles.server.ts` on the owner-console host.
- D1 `platform_role_assignments` for everyone else.

Clerk-side mirror for both owner accounts in both instances:
`public_metadata.role=owner` (with `admin`/`owner`/`super_admin` flags) and
`private_metadata.system_role=super_admin`; organization `hillstreet-org`
with both owners as `org:admin`.

## 6. Verification procedure

Direct Frontend API handshake simulation returns
`dev_browser_unauthenticated` by design — verify in a real JavaScript browser:

1. Push a branch; Cloudflare Pages builds a preview deployment with the
   preview (`pk_test_`) environment. Confirm build-info (`/build-info.json`)
   shows the branch commit.
2. Open `<preview-url>/sign-in`; the Clerk form must render Google and
   GitHub buttons.
3. Click **Google**: landing host `accounts.google.com` with
   `client_id` = the Google client in §2 and
   `redirect_uri=https://dear-civet-6441.clerk.accounts.dev/v1/oauth_callback`.
4. Click **GitHub**: landing host `github.com` with `client_id` =
   `Ov23licuF1KKbUWwCMUL` and the same dev `redirect_uri`.
5. Production: open `https://accounts.open-connect.site/sign-in` and confirm
   the same buttons land with the production `redirect_uri`
   (`https://clerk.open-connect.site/v1/oauth_callback`).

Evidence (2026-12-12): cloud-browser clicks on the preview deployment
(f6efc824, since removed) passed steps 2–4 for both providers; production
portal sign-in and dashboard verified in browser.

## 7. Change procedure

- Changing an OAuth secret: update the provider console and the Clerk
  instance configuration together, then re-run §6. Never commit secrets.
- This repository is connected to Lovable: use normal branch/PR/merge
  commits. Do not force-push, rebase, amend, or squash already-pushed
  commits.
- `clerk doctor` must pass locally before and after instance changes.
