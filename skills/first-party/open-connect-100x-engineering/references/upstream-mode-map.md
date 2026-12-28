# 100x upstream mode map

Source: https://github.com/DeadInternetStudios/100x-engineer-skill
Pinned revision: 34b7ad35d6720ff07f96c878fab83cf2f52150c2
License: MIT, verified from the upstream LICENSE file.

| Upstream skill | Workflow intent | Open Connect / ChatGPT handling |
|---|---|---|
| 100x | Full engineering workflow | Use the Open Connect 100x lifecycle skill and supported tools. |
| 100x-cook | Idea to finished product | Scope, plan, implement, test, review, and hand off. |
| 100x-mockup | Running prototype | Mark the result UNREVIEWED; do not imply production readiness. |
| 100x-wrapup | Deadline-focused main path | Deliver the critical path; document deferred scope. |
| 100x-overnight | Bounded unattended execution | Requires a separately approved runner, schedule, budget, watchdog, and cancellation path. |
| 100x-report | Work report | Read-only summary with links and evidence. |
| 100x-setup | Model/tool role setup | Discover actual host tools; do not assume provider access. |
| 100x-continue | Resume work | Recover the latest verified checkpoint before changes. |
| 100x-judge | Independent review | Review existing artifacts; disclose whether review is truly independent. |
| 100x-grind | Iterative quality improvement | Use explicit acceptance criteria, bounded rounds, and cost limits. |
| 100x-solo | Single-agent workflow | Do not claim independent subagent review. |
| 100x-status | Status report | Report confirmed, pending, blocked, and not-run items. |
| 100x-adhd | Short sequential interaction | Keep tasks atomic and ask one necessary question at a time. |
| 100x-bakeoff | Compare workflows | Use matched criteria; do not claim benchmark results without running them. |

## Runtime boundary

The upstream repository includes a CLI requiring Node.js 22+ and Git, with Playwright used for browser checks. These are not provided by a portable SKILL.md. The Open Connect adapter remains disabled for execution until a dedicated isolated runner passes dependency, source, tenant-isolation, secret-boundary, network-egress, resource-limit, timeout, and recovery tests.
