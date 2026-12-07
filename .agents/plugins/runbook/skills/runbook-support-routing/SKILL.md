---
name: runbook-support-routing
description: Route a support case from confirmed evidence and a matching owned procedure.
---

# Runbook

## Route a support case

Collect evidence and apply an existing support procedure.

1. Capture the case ID, issue category, impact, and known history.
2. Follow the matching procedure. Draft a response from confirmed facts and route missing or sensitive details to the case owner.
3. Record the outcome, owner, and next checkpoint in the case record.

Verify the outcome. The case record shows the selected procedure, supporting facts, and next owner.

- [Pylon · Support Agent Runbooks](https://docs.usepylon.com/pylon-docs/agents/support-agent/build/runbooks)

Start with the current run ID or case record and the service owner's canonical runbook. Record the owner, scope, symptoms, evidence, action, and verification time. Distinguish a proposed step from one actually executed. When the result of a write is uncertain, read the destination before retrying.
