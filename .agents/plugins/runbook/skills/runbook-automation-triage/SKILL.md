---
name: runbook-automation-triage
description: Triage a failed workflow, verify retry safety, and document a recovery outcome.
---

# Runbook

## Triage a failed automation

Find the failing step and decide whether a retry is safe.

1. Record the run ID, project, trigger, timestamp, and last successful step.
2. Check run history and connector status. Classify the failure as transient, blocked by access, invalid input, or quota exhausted.
3. Retry a transient operation only after checking for an existing result. Escalate access failures and queue on quota exhaustion.

Verify the outcome. The run history shows one verified outcome or a blocker with the next owner.

- [Microsoft AI Agent Runbooks](https://microsoft.github.io/ai-agent-runbooks/)
- [Microsoft AI Agent Runbooks on GitHub](https://github.com/microsoft/ai-agent-runbooks)
- [Agentic Runbook · Incident Operations](https://agenticrunbook.com/)
- [Runbook AI · Runbook Library](https://runbookai.net/runbooks/)

## Verify service recovery

Check that the user journey recovered and record the action that restored it.

1. Review the incident scope, latest deployment, and known-good version.
2. Record the recovery action and its result. Compare a health check with an affected user flow.
3. If the checks disagree, keep the incident open and record the next diagnostic action.

Verify the outcome. The incident includes fresh timestamps and evidence for both the health check and user flow.

- [Microsoft AI Agent Runbooks](https://microsoft.github.io/ai-agent-runbooks/)
- [Agentic Runbook · Incident Operations](https://agenticrunbook.com/)

Start with the current run ID or case record and the service owner's canonical runbook. Record the owner, scope, symptoms, evidence, action, and verification time. Distinguish a proposed step from one actually executed. When the result of a write is uncertain, read the destination before retrying.
