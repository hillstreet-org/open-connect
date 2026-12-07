---
name: cookbook-agent-evaluations
description: Build and evaluate an agent release against a fixed fixture set and a baseline.
---

# Cookbook

## Evaluate an agent release

Define measurable release criteria before trying the workflow on live data.

1. Capture a successful case, an ambiguous request, and a tool failure in a fixed test set.
2. Run the current and proposed versions on the same inputs. Compare valid outputs and side effects.
3. Keep the previous version available. Promote the proposed version after the agreed checks pass.

Verify the outcome. The release record names the evaluated version, fixture outcomes, and a rollback target.

- [OpenAI Cookbook · Deployment Manager](https://developers.openai.com/cookbook/examples/agents_sdk/deployment_manager/readme)
- [Microsoft AI Agent Runbooks](https://microsoft.github.io/ai-agent-runbooks/)

Use the linked examples as sources. Pick a recipe that fits the user's runtime and permissions, verify current dependencies and prices, and adapt the pattern to the user's inputs. Return the chosen recipe, a runnable fixture or clearly marked proposed implementation, and the observed outcome. Preserve source attribution and review the upstream license before incorporating code.
