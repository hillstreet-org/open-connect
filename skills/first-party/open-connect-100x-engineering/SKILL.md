---
name: open-connect-100x-engineering
description: Use when the user asks for a complete engineering build, repair, prototype, independent review, status report, continuation, or evidence-backed release using the 100x workflow family through supported ChatGPT and Open Connect capabilities.
---

# Open Connect 100x Engineering

## Purpose

Provide a ChatGPT-compatible, cloud-first adaptation of the 100x engineering workflow. This skill coordinates planning, implementation, review, testing, and evidence capture using only tools actually available to the current ChatGPT session or authenticated Open Connect MCP server.

Upstream source: https://github.com/DeadInternetStudios/100x-engineer-skill
Pinned upstream revision: 34b7ad35d6720ff07f96c878fab83cf2f52150c2
Upstream license: MIT (verified from the repository LICENSE at the pinned revision).

## Host compatibility

- This skill is portable instruction content; it does not install a CLI, browser, Node runtime, Git executable, or background agent.
- Use ChatGPT website-compatible connected tools and the cloud Open Connect MCP endpoint where the host exposes them.
- If a task requires shell, filesystem, browser automation, or long-running processes, first discover a supported isolated cloud runtime and verify its authorization, limits, network policy, and tenant boundary.
- Do not assume desktop-only tools are available in ChatGPT web or mobile clients.
- Do not run arbitrary commands in a Cloudflare Worker. The upstream CLI is a separate Node.js runtime and remains disabled until its runner passes security review.
- Never invent test output, deployment evidence, connected accounts, or tool availability.

## Workflow

1. Scope: restate the requested outcome, identify constraints, classify read/write effects, and distinguish confirmed facts from assumptions.
2. Inventory: inspect the canonical repository, current branch, project instructions, existing registries, app connections, skills, and available tool schemas before editing.
3. Plan: break cross-system work into independently verifiable tasks. Prefer the smallest reversible change and preserve existing credentials, IDs, and working integrations.
4. Build: use test-driven development for behavior changes. Make changes on an isolated branch and keep generated files under their owning generators.
5. Verify: run focused tests first, then relevant lint, typecheck, build, security, contract, OAuth, browser, and deployment checks. Record exact evidence and skipped checks.
6. Review: check correctness, security, tenant isolation, secrets handling, compatibility, and rollback before proposing a merge.
7. Release: merge or deploy only when explicitly authorized and all required gates pass. Verify the provider-confirmed deployment and live health after promotion.
8. Handoff: report confirmed, pending, blocked, and not-run items separately; include branch, commit, changed paths, test evidence, deployment state, and rollback reference.

## Modes

Recognize these upstream mode names as workflow intents, not as proof that their separate CLI implementations are installed:

- 100x: complete scoped engineering task with evidence.
- 100x-cook: turn a concise idea into a reviewed implementation.
- 100x-mockup: produce a prototype and clearly label it unreviewed.
- 100x-wrapup: prioritize the main path and defer nonessential work.
- 100x-overnight: plan bounded unattended work; do not launch it without a verified runner, explicit schedule, budget, and cancellation controls.
- 100x-report: summarize completed work and evidence without changing files.
- 100x-setup: inventory model/tool capabilities and assign safe roles.
- 100x-continue: recover the last verified checkpoint and continue.
- 100x-judge: review existing work without adding features.
- 100x-grind: iterate against explicit quality gates with a fixed round and cost limit.
- 100x-solo: complete the workflow without claiming independent subagent review.
- 100x-status: report current state and blockers.
- 100x-adhd: use short, sequential steps and one clarification at a time.
- 100x-bakeoff: compare approaches using the same criteria and disclose limitations.

See references/upstream-mode-map.md for the source mapping and constraints.

## Open Connect integration rules

- Treat ChatGPT app references, portable skills, MCP providers, executable runtimes, and Open Connect capability handles as separate resource types.
- Discover actual tools and schemas before claiming a provider is callable.
- Default to discovery and read-only operations. Require explicit approval for writes, merges, deployment, external publishing, permissions, credentials, and destructive changes.
- Pass opaque credential references only. Never place tokens, keys, or secrets in prompts, skills, logs, manifests, or plugin archives.
- Enforce per-tenant authorization, audit events, timeouts, rate limits, idempotency, and rollback for server-side tools.
- Do not automate financial transactions, real-money trading, gambling, or monetary reward claims.

## Completion standard

A task is complete only when its acceptance criteria have fresh evidence. A merged PR is not proof of a production deployment; a successful build is not proof of OAuth; a catalog entry is not proof of a live integration. State exactly what was and was not verified.
