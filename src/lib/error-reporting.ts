/**
 * Production error reporting for Open-Connect.
 * Captures errors to Sentry when the SDK is initialised, falls back to console.
 */
import { Sentry } from "./sentry";

export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") {
    console.error("[Open-Connect]", error, context);
    return;
  }

  const message =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  console.error("[Open-Connect]", message, { stack, route: window.location.pathname, ...context });

  // Forward to Sentry if initialised (no-op when DSN is absent).
  Sentry.withScope((scope) => {
    scope.setExtras({ route: window.location.pathname, ...context });
    if (error instanceof Error || error instanceof Response) {
      Sentry.captureException(error);
    } else {
      Sentry.captureMessage(message, "error");
    }
  });
}

/** @deprecated Use reportError — kept temporarily for import compatibility */
export const reportLovableError = reportError;
