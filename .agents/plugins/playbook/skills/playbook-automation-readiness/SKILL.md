---
name: playbook-automation-readiness
description: Decide whether recurring work is ready to schedule and define operating limits.
---

# Playbook

## Decide what to schedule

Choose recurring work that can run inside the configured free quota.

1. Identify an authorized, repeatable action with a clear trigger, owner, input, and expected output.
2. Run it manually and verify the output. Define a timeout, a duplicate-run policy, and how to queue work when free quota runs out.
3. Set a schedule only after the manual result meets the acceptance criteria. Verify the first scheduled run in history.

Verify the outcome. The first scheduled run used the intended provider, produced one expected result, and recorded its status.

- [OpenAI Cookbook · ChatGPT](https://developers.openai.com/cookbook/topic/chatgpt)
- [OpenAI Cookbook · Deployment Manager](https://developers.openai.com/cookbook/examples/agents_sdk/deployment_manager/readme)

Return a decision record with the recommended option, owner, assumptions, prerequisites, exit criteria, and first verified next action. Use the user's configured scope and cost policy. Treat external products as optional references and verify their availability before relying on them.
