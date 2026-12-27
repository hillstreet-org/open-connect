import { createFileRoute } from "@tanstack/react-router";
import { verifyToken } from "@clerk/backend";
import { z } from "zod";
import { json } from "@/lib/gateway.server";

function jsonError(message: string, status = 400) {
  return json({ error: message }, status);
}

async function getUserId(request: Request): Promise<string | null> {
  const secretKey = process.env["CLERK_SECRET_KEY"];
  if (!secretKey) return null;
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return null;
  try {
    const payload = await verifyToken(token, { secretKey });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

// Supabase client returned from @/integrations/supabase/client.server
interface Db {
  from: (table: string) => DbQuery;
}

interface DbQuery extends PromiseLike<{ data: unknown; error: unknown }> {
  select: (cols?: string) => DbQuery;
  eq: (col: string, val: unknown) => DbQuery;
  in: (col: string, vals: unknown[]) => DbQuery;
  order: (col: string, opts?: { ascending?: boolean }) => DbQuery;
  limit: (count: number) => DbQuery;
  maybeSingle: () => Promise<{ data: unknown; error: unknown }>;
  insert: (row: unknown) => DbQuery;
  update: (row: unknown) => DbQuery;
}

async function db(): Promise<Db> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as Db;
}

interface DbDevice {
  id: string;
  user_id: string;
  provider: string;
  name: string;
  model: string;
  platform_version: string;
  serial: string;
  status: string;
  runtime_id: string | null;
  storage_reference: string | null;
  capabilities: unknown;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

interface DbSession {
  id: string;
  device_id: string;
  user_id: string;
  state: string;
  connection_type: string;
  last_activity_at: string;
  created_at: string;
  ended_at: string | null;
}

export const Route = createFileRoute("/api/internal/cloud-phone")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const userId = await getUserId(request);
        if (!userId) {
          return jsonError("Missing bearer token", 401);
        }

        const d = await db();
        const { data: devices, error } = await d
          .from("cloud_phone_devices")
          .select(
            "id, provider, name, model, platform_version, serial, status, runtime_id, storage_reference, capabilities, last_seen_at, created_at, updated_at",
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) {
          return jsonError(String(error), 500);
        }

        const sessionD = await db();
        const { data: sessions, error: sessionError } = await sessionD
          .from("cloud_phone_sessions")
          .select("id, device_id, state, connection_type, last_activity_at, created_at, ended_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (sessionError) {
          return jsonError(String(sessionError), 500);
        }

        return json({
          devices: (devices as DbDevice[]) ?? [],
          sessions: (sessions as DbSession[]) ?? [],
        });
      },
      POST: async ({ request }) => {
        const userId = await getUserId(request);
        if (!userId) {
          return jsonError("Missing bearer token", 401);
        }

        const body = await request.json().catch(() => null);
        const { action, ...payload } = body ?? {};

        const d = await db();

        if (action === "enroll") {
          const enrollSchema = z.object({
            provider: z.enum([
              "android-physical",
              "android-virtual",
              "ios-physical",
              "ios-simulator",
            ]),
            name: z.string().min(1).max(240),
            model: z.string().min(1).max(120),
            platform_version: z.string().min(1).max(120),
            serial: z.string().min(1).max(120),
            capabilities: z.record(z.string(), z.unknown()).optional().default({}),
          });
          const parsed = enrollSchema.safeParse(payload);
          if (!parsed.success) {
            return jsonError("Invalid request body", 400);
          }

          const { provider, name, model, platform_version, serial, capabilities } = parsed.data;

          const { data: existing } = await d
            .from("cloud_phone_devices")
            .select("id, status")
            .eq("user_id", userId)
            .eq("provider", provider)
            .eq("serial", serial)
            .maybeSingle();

          if (existing) {
            const existingDevice = existing as { id: string; status: string };
            return json(
              {
                device: {
                  id: existingDevice.id,
                  status: existingDevice.status,
                  already_enrolled: true,
                },
              },
              200,
            );
          }

          const { data: device, error } = await d
            .from("cloud_phone_devices")
            .insert({
              user_id: userId,
              provider,
              name,
              model,
              platform_version,
              serial,
              status: "enrolled",
              capabilities,
            })
            .select(
              "id, provider, name, model, platform_version, serial, status, runtime_id, storage_reference, capabilities, created_at",
            )
            .maybeSingle();

          if (error) {
            return jsonError(String(error), 500);
          }

          return json({ device, already_enrolled: false }, 201);
        }

        if (action === "create_session") {
          const sessionSchema = z.object({
            device_id: z.string().uuid(),
            connection_type: z.enum(["local-bridge", "cloudflare-tunnel", "websocket"]),
          });
          const parsed = sessionSchema.safeParse(payload);
          if (!parsed.success) {
            return jsonError("Invalid request body", 400);
          }

          const { device_id, connection_type } = parsed.data;

          const { data: device, error: deviceError } = await d
            .from("cloud_phone_devices")
            .select("id, user_id, status")
            .eq("id", device_id)
            .maybeSingle();

          if (deviceError || !device) {
            return jsonError("Device not found", 404);
          }

          if ((device as DbDevice).user_id !== userId) {
            return jsonError("Device not owned by user", 403);
          }
          if (!["enrolled", "ready"].includes((device as DbDevice).status)) {
            return jsonError("Device not ready for session", 409);
          }

          const { data: activeSession } = await d
            .from("cloud_phone_sessions")
            .select("id, state")
            .eq("device_id", device_id)
            .in("state", ["connecting", "active", "paused"])
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (activeSession) {
            return json(
              {
                session: {
                  id: (activeSession as DbSession).id,
                  state: (activeSession as DbSession).state,
                  already_active: true,
                },
              },
              200,
            );
          }

          const { data: session, error } = await d
            .from("cloud_phone_sessions")
            .insert({ device_id, user_id: userId, state: "connecting", connection_type })
            .select("id, device_id, state, connection_type, last_activity_at, created_at")
            .maybeSingle();

          if (error) {
            // The partial unique index is the concurrency authority. If another
            // request won the race, return that active session instead of creating
            // a second one or surfacing a spurious 500.
            const { data: racedSession, error: racedLookupError } = await d
              .from("cloud_phone_sessions")
              .select(
                "id, device_id, state, connection_type, last_activity_at, created_at, ended_at",
              )
              .eq("device_id", device_id)
              .in("state", ["connecting", "active", "paused"])
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle();
            if (!racedLookupError && racedSession) {
              const active = racedSession as DbSession;
              return json(
                {
                  session: { id: active.id, state: active.state, already_active: true },
                },
                200,
              );
            }
            return jsonError(String(error), 500);
          }

          return json({ session, already_active: false }, 201);
        }

        if (action === "session_action") {
          const sessionActionSchema = z.object({
            session_id: z.string().uuid(),
            action: z.enum(["pause", "resume", "end"]),
          });
          const parsed = sessionActionSchema.safeParse(payload);
          if (!parsed.success) {
            return jsonError("Invalid request body", 400);
          }

          const { session_id, action: sessionAction } = parsed.data;

          const { data: session, error: sessionError } = await d
            .from("cloud_phone_sessions")
            .select("id, user_id, state")
            .eq("id", session_id)
            .maybeSingle();

          if (sessionError || !session) {
            return jsonError("Session not found", 404);
          }

          if ((session as DbSession).user_id !== userId) {
            return jsonError("Session not owned by user", 403);
          }

          const now = new Date().toISOString();
          let newState: string;

          switch (sessionAction) {
            case "pause":
              if (!["active", "paused"].includes((session as DbSession).state)) {
                return jsonError(
                  "Cannot pause session in state: " + (session as DbSession).state,
                  409,
                );
              }
              newState = "paused";
              break;
            case "resume":
              if ((session as DbSession).state !== "paused") {
                return jsonError(
                  "Cannot resume session in state: " + (session as DbSession).state,
                  409,
                );
              }
              newState = "active";
              break;
            case "end":
              if ((session as DbSession).state === "ended") {
                return json(
                  {
                    session: {
                      id: (session as DbSession).id,
                      state: (session as DbSession).state,
                      already_ended: true,
                    },
                  },
                  200,
                );
              }
              newState = "ended";
              break;
            default:
              return jsonError("Unknown action", 400);
          }

          const { data: updated, error } = await d
            .from("cloud_phone_sessions")
            .update({
              state: newState,
              last_activity_at: now,
              ...(sessionAction === "end" ? { ended_at: now } : {}),
            })
            .eq("id", session_id)
            .select("id, state, last_activity_at, ended_at")
            .maybeSingle();

          if (error) {
            return jsonError(String(error), 500);
          }

          return json({ session: updated });
        }

        return jsonError("Unknown action", 400);
      },
    },
  },
});
