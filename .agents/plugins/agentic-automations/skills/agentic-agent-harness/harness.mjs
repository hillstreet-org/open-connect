const STEPS = Object.freeze(["discover", "read", "verify"]);
const ALLOWED_OUTCOMES = new Set(["ok", "forbidden", "timeout", "quota"]);

export function runFixture({ eventKey, observations, seen = [], maxSteps = 5 }) {
  if (typeof eventKey !== "string" || !eventKey.trim())
    throw new TypeError("Event key is required");
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1) throw new RangeError("Invalid step budget");

  const trace = [];
  const result = (status, reason) => ({ eventKey, status, reason, trace });

  if (seen.includes(eventKey)) return result("stopped", "duplicate_trigger");

  for (const step of STEPS) {
    const outcomes = observations[step];
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      if (trace.length >= maxSteps) return result("stopped", "step_budget");
      const observed = outcomes?.[attempt - 1];
      if (!ALLOWED_OUTCOMES.has(observed)) return result("blocked", "missing_fixture_observation");
      trace.push({ step, attempt, observed });

      if (observed === "ok") break;
      if (observed === "forbidden") return result("blocked", "missing_permission");
      if (observed === "quota") return result("queued", "free_quota_exhausted");
      if (attempt === 2) return result("failed", "retry_limit");
    }
  }

  return result("succeeded", "verified");
}
