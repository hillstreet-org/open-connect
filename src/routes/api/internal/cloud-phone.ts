/* eslint-disable @typescript-eslint/no-explicit-any */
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

export const Route = createFileRoute("/api/internal/cloud-phone")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const userId = await getUserId(request);
        if (!userId) {
          return jsonError("Missing bearer token", 401);
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const db = supabaseAdmin as any;

        const { data: devices, error } = await db
          .from("cloud_phone_devices")
          .select(
            "id, provider, name, model, platform_version, serial, status, runtime_id, storage_reference, capabilities, last_seen_at, created_at, updated_at",
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error) {
          return jsonError(error.message, 500);
        }

        const { data: sessions, error: sessionError } = await db
          .from("cloud_phone_sessions")
          .select("id, device_id, state, connection_type, last_activity_at, created_at, ended_at")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (sessionError) {
          return jsonError(sessionError.message, 500);
        }

        return json({
          devices: devices ?? [],
          sessions: sessions ?? [],
        });
      },
      POST: async ({ request }) => {
        const userId = await getUserId(request);
        if (!userId) {
          return jsonError("Missing bearer token", 401);
        }

        const body = await request.json().catch(() => null);
        const { action, ...payload } = body ?? {};

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const db = supabaseAdmin as any;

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

          const { data: existing } = await db
            .from("cloud_phone_devices")
            .select("id, status")
            .eq("user_id", userId)
            .eq("provider", provider)
            .eq("serial", serial)
            .maybeSingle();

          if (existing) {
            return json(
              {
                device: {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  id: existing.id,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  status: existing.status,
                  already_enrolled: true,
                },
              },
              200,
            );
          }

          const { data: device, error } = await db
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
            return jsonError(error.message, 500);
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

          const { data: device, error: deviceError } = await db
            .from("cloud_phone_devices")
            .select("id, user_id, status")
            .eq("id", device_id)
            .maybeSingle();

          if (deviceError || !device) {
            return jsonError("Device not found", 404);
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if (device.user_id !== userId) {
            return jsonError("Device not owned by user", 403);
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if (!["enrolled", "ready"].includes(device.status)) {
            return jsonError("Device not ready for session", 409);
          }

          const { data: activeSession } = await db
            .from("cloud_phone_sessions")
            .select("id, state")
            .eq("device_id", device_id)
            .in("state", ["connecting", "active", "paused"])
            .maybeSingle();

          if (activeSession) {
            return json(
              {
                session: {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  id: activeSession.id,
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  state: activeSession.state,
                  already_active: true,
                },
              },
              200,
            );
          }

          const { data: session, error } = await db
            .from("cloud_phone_sessions")
            .insert({ device_id, user_id: userId, state: "connecting", connection_type })
            .select("id, device_id, state, connection_type, last_activity_at, created_at")
            .maybeSingle();

          if (error) {
            return jsonError(error.message, 500);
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

          const { data: session, error: sessionError } = await db
            .from("cloud_phone_sessions")
            .select("id, user_id, state")
            .eq("id", session_id)
            .maybeSingle();

          if (sessionError || !session) {
            return jsonError("Session not found", 404);
          }
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if (session.user_id !== userId) {
            return jsonError("Session not owned by user", 403);
          }

          const now = new Date().toISOString();
          let newState: string;

          switch (sessionAction) {
            case "pause":
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if (!["active", "paused"].includes(session.state)) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return jsonError("Cannot pause session in state: " + session.state, 409);
              }
              newState = "paused";
              break;
            case "resume":
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if (session.state !== "paused") {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return jsonError("Cannot resume session in state: " + session.state, 409);
              }
              newState = "active";
              break;
            case "end":
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if (session.state === "ended") {
                return json(
                  {
                    session: {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      id: session.id,
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      state: session.state,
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

          const { data: updated, error } = await db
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
            return jsonError(error.message, 500);
          }

          return json({ session: updated });
        }

        return jsonError("Unknown action", 400);
      },
    },
  },
});
