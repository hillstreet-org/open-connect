/**
 * Sentry error monitoring for Open-Connect.
 * Initialises the SDK once on the client side.
 * DSN is injected by Vite at build time from VITE_SENTRY_DSN.
 */
import * as Sentry from "@sentry/react";

const dsn = import.meta.env["VITE_SENTRY_DSN"] as string | undefined;

if (typeof window !== "undefined" && dsn) {
  Sentry.init({
    dsn,
    environment: import.meta.env.MODE ?? "production",
    // Capture 10 % of transactions for performance monitoring.
    tracesSampleRate: 0.1,
    // Capture 100 % of sessions that contain an error for Session Replay.
    replaysOnErrorSampleRate: 1.0,
    // Integrations that activate with the browser.
    integrations: [Sentry.browserTracingIntegration()],
  });
}

export { Sentry };
