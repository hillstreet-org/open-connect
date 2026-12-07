export type GuideKind = "cookbook" | "runbook" | "playbook";

type GuideEntry = {
  title: string;
  description: string;
  steps: string[];
  check: string;
  sources: { label: string; url: string }[];
};

type Guide = {
  title: string;
  description: string;
  entries: GuideEntry[];
};

export const agentGuides: Record<GuideKind, Guide> = {
  cookbook: {
    title: "Cookbook",
    description: "Reusable examples for building agents, tool calls, and handoffs.",
    entries: [
      {
        title: "Choose a multi-agent pattern",
        description:
          "Compare a single agent, a handoff, and a manager with specialists against the same fixture.",
        steps: [
          "Write one objective, a fixed output schema, and a test fixture with a known answer.",
          "Run a single-agent baseline. Split research, drafting, and review only when a role needs distinct context or tools.",
          "Assign one coordinator to collect results and resolve disagreement. Compare accuracy, latency, and tool usage.",
        ],
        check:
          "The coordinator returns a schema-valid answer and can explain any unverified claim.",
        sources: [
          {
            label: "Agents Cookbook · Multi-agent systems",
            url: "https://agentscookbook.com/docs/learn/?sub=multi-agent",
          },
          {
            label: "Qoder Cloud Cookbook",
            url: "https://qoder.com/cloud/cookbook",
          },
          {
            label: "OpenAI Cookbook · Agents",
            url: "https://developers.openai.com/cookbook/topic/agents",
          },
        ],
      },
      {
        title: "Test a tool-using agent",
        description:
          "Give an agent a narrow tool contract and test success, failure, and missing permissions.",
        steps: [
          "Use typed inputs and outputs with an explicit allowlist of tools and data scopes.",
          "Test a successful call, malformed arguments, and a denied or timed-out connection with fixtures.",
          "Record the request ID, result status, and evidence without logging credentials or sensitive payloads.",
        ],
        check:
          "Each fixture yields its expected status and the trace identifies the step that produced it.",
        sources: [
          {
            label: "OpenAI Cookbook · Agents",
            url: "https://developers.openai.com/cookbook/topic/agents",
          },
          {
            label: "OpenAI Cookbook · ChatGPT",
            url: "https://developers.openai.com/cookbook/topic/chatgpt",
          },
          {
            label: "OpenAI Cookbook on GitHub",
            url: "https://github.com/openai/openai-cookbook",
          },
        ],
      },
      {
        title: "Evaluate an agent release",
        description: "Define measurable release criteria before trying the workflow on live data.",
        steps: [
          "Capture a successful case, an ambiguous request, and a tool failure in a fixed test set.",
          "Run the current and proposed versions on the same inputs. Compare valid outputs and side effects.",
          "Keep the previous version available. Promote the proposed version after the agreed checks pass.",
        ],
        check:
          "The release record names the evaluated version, fixture outcomes, and a rollback target.",
        sources: [
          {
            label: "OpenAI Cookbook · Deployment Manager",
            url: "https://developers.openai.com/cookbook/examples/agents_sdk/deployment_manager/readme",
          },
          {
            label: "Microsoft AI Agent Runbooks",
            url: "https://microsoft.github.io/ai-agent-runbooks/",
          },
        ],
      },
    ],
  },
  runbook: {
    title: "Runbook",
    description: "Step-by-step procedures for triage, recovery, and verification.",
    entries: [
      {
        title: "Triage a failed automation",
        description: "Find the failing step and decide whether a retry is safe.",
        steps: [
          "Record the run ID, project, trigger, timestamp, and last successful step.",
          "Check run history and connector status. Classify the failure as transient, blocked by access, invalid input, or quota exhausted.",
          "Retry a transient operation only after checking for an existing result. Escalate access failures and queue on quota exhaustion.",
        ],
        check: "The run history shows one verified outcome or a blocker with the next owner.",
        sources: [
          {
            label: "Microsoft AI Agent Runbooks",
            url: "https://microsoft.github.io/ai-agent-runbooks/",
          },
          {
            label: "Microsoft AI Agent Runbooks on GitHub",
            url: "https://github.com/microsoft/ai-agent-runbooks",
          },
          {
            label: "Agentic Runbook · Incident Operations",
            url: "https://agenticrunbook.com/",
          },
          {
            label: "Runbook AI · Runbook Library",
            url: "https://runbookai.net/runbooks/",
          },
        ],
      },
      {
        title: "Route a support case",
        description: "Collect evidence and apply an existing support procedure.",
        steps: [
          "Capture the case ID, issue category, impact, and known history.",
          "Follow the matching procedure. Draft a response from confirmed facts and route missing or sensitive details to the case owner.",
          "Record the outcome, owner, and next checkpoint in the case record.",
        ],
        check: "The case record shows the selected procedure, supporting facts, and next owner.",
        sources: [
          {
            label: "Pylon · Support Agent Runbooks",
            url: "https://docs.usepylon.com/pylon-docs/agents/support-agent/build/runbooks",
          },
        ],
      },
      {
        title: "Verify service recovery",
        description:
          "Check that the user journey recovered and record the action that restored it.",
        steps: [
          "Review the incident scope, latest deployment, and known-good version.",
          "Record the recovery action and its result. Compare a health check with an affected user flow.",
          "If the checks disagree, keep the incident open and record the next diagnostic action.",
        ],
        check:
          "The incident includes fresh timestamps and evidence for both the health check and user flow.",
        sources: [
          {
            label: "Microsoft AI Agent Runbooks",
            url: "https://microsoft.github.io/ai-agent-runbooks/",
          },
          {
            label: "Agentic Runbook · Incident Operations",
            url: "https://agenticrunbook.com/",
          },
        ],
      },
    ],
  },
  playbook: {
    title: "Playbook",
    description:
      "Decision guides for choosing agent roles, automation scope, and rollout criteria.",
    entries: [
      {
        title: "Roll out an agent workflow",
        description: "Choose the right starting scope and define how to expand it.",
        steps: [
          "Define the owner, business outcome, input source, and task boundary.",
          "Start with a representative dry run using the least-privilege tools available. Choose a baseline and measurable exit criteria.",
          "Run a small pilot, review the outcomes and failure cases, then decide whether to expand, revise, or pause.",
        ],
        check:
          "The owner can point to pilot evidence, promotion criteria, and a pause or rollback procedure.",
        sources: [
          {
            label: "Agent Academy · Agentic AI Business Analyst",
            url: "https://agentacademy.ai/courses/agentic-ai-business-analyst/",
          },
          {
            label: "Agents Cookbook · Multi-agent systems",
            url: "https://agentscookbook.com/docs/learn/?sub=multi-agent",
          },
          {
            label: "Microsoft AI Agent Runbooks",
            url: "https://microsoft.github.io/ai-agent-runbooks/",
          },
        ],
      },
      {
        title: "Automate a document intake",
        description:
          "Design a workflow that validates extracted fields before handing work downstream.",
        steps: [
          "List document types and required fields. Agree a minimum confidence threshold and a handling path for exceptions.",
          "Evaluate extraction with representative fixtures and record missing fields and validation failures.",
          "Route uncertain records for review. Track verified fields and attach the source document reference to the output.",
        ],
        check:
          "A downstream reader can trace each accepted field to its review outcome and source.",
        sources: [
          {
            label: "ABBYY · Document Automation",
            url: "https://www.abbyy.com/",
          },
          {
            label: "Agent Academy · Agentic AI Business Analyst",
            url: "https://agentacademy.ai/courses/agentic-ai-business-analyst/",
          },
        ],
      },
      {
        title: "Decide what to schedule",
        description: "Choose recurring work that can run inside the configured free quota.",
        steps: [
          "Identify an authorized, repeatable action with a clear trigger, owner, input, and expected output.",
          "Run it manually and verify the output. Define a timeout, a duplicate-run policy, and how to queue work when free quota runs out.",
          "Set a schedule only after the manual result meets the acceptance criteria. Verify the first scheduled run in history.",
        ],
        check:
          "The first scheduled run used the intended provider, produced one expected result, and recorded its status.",
        sources: [
          {
            label: "OpenAI Cookbook · ChatGPT",
            url: "https://developers.openai.com/cookbook/topic/chatgpt",
          },
          {
            label: "OpenAI Cookbook · Deployment Manager",
            url: "https://developers.openai.com/cookbook/examples/agents_sdk/deployment_manager/readme",
          },
        ],
      },
    ],
  },
};
