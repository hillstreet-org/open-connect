import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  archiveWorkspace,
  createWorkspace,
  getWorkspaceSnapshot,
  type Workspace,
  parseWorkspaceSnapshot,
  renameWorkspace,
  subscribeToWorkspaces,
} from "#/lib/workspaces";

export const Route = createFileRoute("/")({ component: Home });

type Section =
  | "Overview"
  | "AI Agents"
  | "AI Providers"
  | "AI Knowledge"
  | "AI Integrations"
  | "Marketplace"
  | "AI Operations"
  | "Security & Access";

const navigation: { label: Section; icon: string; detail: string }[] = [
  { label: "Overview", icon: "◫", detail: "Workspace overview" },
  { label: "AI Agents", icon: "◎", detail: "Agent registry and connections" },
  { label: "AI Providers", icon: "◈", detail: "Models and gateway routing" },
  { label: "AI Knowledge", icon: "▤", detail: "Project knowledge and RAG" },
  { label: "AI Integrations", icon: "⌘", detail: "MCP servers, APIs and tools" },
  { label: "Marketplace", icon: "▣", detail: "Discover verified Open Connect resources" },
  { label: "AI Operations", icon: "▦", detail: "Tasks, runs and approvals" },
  { label: "Security & Access", icon: "⬡", detail: "Policies and audit history" },
];

const agentNames = ["Codex", "Claude Code", "OpenCode", "OpenClaw", "Hermes", "ParaDev"];

function Home() {
  const workspaceSnapshot = useSyncExternalStore(
    subscribeToWorkspaces,
    getWorkspaceSnapshot,
    () => null,
  );
  const workspaces = useMemo(() => parseWorkspaceSnapshot(workspaceSnapshot), [workspaceSnapshot]);
  const [activeId, setActiveId] = useState("");
  const [section, setSection] = useState<Section>("Overview");
  const [switcher, setSwitcher] = useState<"For You" | "Platform" | "Bench">("For You");
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!createOpen) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = modalRef.current;
    const getFocusable = () =>
      Array.from(
        modal?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");

    getFocusable()[0]?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setCreateOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        modal?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      if (!modal?.contains(activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      } else if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [createOpen]);
  const activeWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.id === activeId) ?? workspaces[0] ?? null,
    [workspaces, activeId],
  );

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const workspace = createWorkspace(window.localStorage, { name, description });
      setActiveId(workspace.id);
      setName("");
      setDescription("");
      setCreateOpen(false);
      setSection("Overview");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create workspace");
    }
  }

  function handleRename(workspace: Workspace) {
    const nextName = window.prompt("Rename workspace", workspace.name);
    if (nextName === null) return;
    try {
      renameWorkspace(window.localStorage, workspace.id, nextName);
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Unable to rename workspace");
    }
  }

  function handleArchive(workspace: Workspace) {
    if (
      !window.confirm(
        `Archive “${workspace.name}”? It will disappear from the active workspace list on this browser.`,
      )
    )
      return;
    try {
      archiveWorkspace(window.localStorage, workspace.id);
      const remaining = parseWorkspaceSnapshot(getWorkspaceSnapshot());
      if (activeWorkspace?.id === workspace.id) setActiveId(remaining[0]?.id ?? "");
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Unable to archive workspace");
    }
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => setSection("Overview")}>
          <span className="brand-mark">
            S<span>.</span>
          </span>
          <span>
            <strong>Street Agentic AI</strong>
            <small>HILLSTREET CONTROL PLANE</small>
          </span>
        </a>

        <div className="workspace-switcher">
          <span className="eyebrow">CURRENT WORKSPACE</span>
          <select
            aria-label="Select workspace"
            value={activeId || workspaces[0]?.id || ""}
            onChange={(event) => setActiveId(event.target.value)}
            disabled={!workspaces.length}
          >
            {!workspaces.length && <option value="">No workspaces yet</option>}
            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
          <button className="create-workspace-link" onClick={() => setCreateOpen(true)}>
            ＋ Create workspace
          </button>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          <span className="eyebrow nav-label">WORKSPACE</span>
          {navigation.map((item) => (
            <button
              className={`nav-item ${section === item.label ? "active" : ""}`}
              key={item.label}
              onClick={() => setSection(item.label)}
              title={item.detail}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === "AI Operations" && <span className="nav-count">0</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="gateway-status">
            <span className="status-dot muted" />
            <span>
              <strong>Gateway</strong>
              <small>Authorization required</small>
            </span>
            <span className="status-pill">SETUP</span>
          </div>
          <div className="profile-row">
            <div className="avatar">HS</div>
            <span>
              <strong>HillStreet</strong>
              <small>Workspace owner</small>
            </span>
            <span className="more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <label className="eyebrow" htmlFor="product-switcher">
              OPEN CONNECT
            </label>
            <select
              id="product-switcher"
              aria-label="Switch Open Connect area"
              value={switcher}
              onChange={(event) => {
                const next = event.target.value as "For You" | "Platform" | "Bench";
                setSwitcher(next);
                setSection(
                  next === "For You"
                    ? "Overview"
                    : next === "Platform"
                      ? "AI Agents"
                      : "AI Operations",
                );
              }}
            >
              <option>For You</option>
              <option>Platform</option>
              <option>Bench</option>
            </select>
            <span>Street Agentic AI</span>
            <span className="crumb-sep">/</span>
            <strong>{section}</strong>
          </div>
          <div className="top-actions">
            <span className="environment">
              <i /> LOCAL WORKSPACE
            </span>
            <button className="icon-button" aria-label="Notifications">
              ♧
            </button>
            <button className="help-button">Help & docs ↗</button>
          </div>
        </header>

        <div className="content-wrap">
          {section === "Overview" ? (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow accent">YOUR AI CONTROL PLANE</div>
                  <h1>
                    {activeWorkspace
                      ? `Welcome to ${activeWorkspace.name}`
                      : "Build your AI workspace"}
                  </h1>
                  <p>
                    Bring your projects, agents, models and knowledge into one governed environment.
                  </p>
                </div>
                <button className="primary-button" onClick={() => setCreateOpen(true)}>
                  ＋ New workspace
                </button>
              </div>

              <div className="notice-banner">
                <span className="notice-icon">i</span>
                <div>
                  <strong>Local workspace mode</strong>
                  <p>
                    Workspaces are currently saved in this browser only. Connect Open Connect
                    identity and persistent storage to enable secure cross-device collaboration.
                  </p>
                </div>
                <span className="notice-state">NOT SYNCED</span>
              </div>

              {!activeWorkspace ? (
                <section className="empty-workspace-card">
                  <div className="empty-illustration">
                    <div className="orbit orbit-one" />
                    <div className="orbit orbit-two" />
                    <div className="core-mark">
                      S<span>.</span>
                    </div>
                    <div className="orbit-node node-one">⌘</div>
                    <div className="orbit-node node-two">◈</div>
                    <div className="orbit-node node-three">◎</div>
                  </div>
                  <div className="eyebrow accent">GET STARTED</div>
                  <h2>Create your first workspace</h2>
                  <p>
                    Start with a dedicated space for a business, product, or development project.
                    Each workspace keeps its projects and AI resources organized separately.
                  </p>
                  <button className="primary-button" onClick={() => setCreateOpen(true)}>
                    Create your first workspace <span>→</span>
                  </button>
                  <div className="empty-footnote">
                    No subscription or paid model is required to create a local workspace.
                  </div>
                </section>
              ) : (
                <>
                  <div className="metric-grid">
                    <Metric label="Projects" value="0" note="No projects added" icon="▦" />
                    <Metric
                      label="Connected agents"
                      value="0"
                      note="Connect an agent to begin"
                      icon="◎"
                    />
                    <Metric label="AI providers" value="0" note="Gateway setup required" icon="◈" />
                    <Metric
                      label="Knowledge sources"
                      value="0"
                      note="No sources indexed"
                      icon="▤"
                    />
                  </div>
                  <section className="workspace-overview-card">
                    <div className="section-heading">
                      <div>
                        <div className="eyebrow">ACTIVE WORKSPACE</div>
                        <h2>{activeWorkspace.name}</h2>
                        <p>{activeWorkspace.description || "No description added."}</p>
                      </div>
                      <div className="workspace-actions">
                        <button
                          className="secondary-button"
                          onClick={() => handleRename(activeWorkspace)}
                        >
                          Rename
                        </button>
                        <button
                          className="quiet-button"
                          onClick={() => handleArchive(activeWorkspace)}
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                    <div className="workspace-meta">
                      <span>
                        <i className="status-dot good" /> Active
                      </span>
                      <span>
                        Created {new Date(activeWorkspace.createdAt).toLocaleDateString()}
                      </span>
                      <span>Personal browser storage</span>
                    </div>
                  </section>
                  <div className="section-heading lower-heading">
                    <div>
                      <div className="eyebrow">WORKSPACE MODULES</div>
                      <h2>Build your AI environment</h2>
                      <p>Configure each layer when its connection and authorization are ready.</p>
                    </div>
                  </div>
                  <div className="module-grid">
                    <Module
                      icon="◎"
                      title="AI Agents"
                      description="Register Codex, Claude Code, OpenCode, OpenClaw, Hermes and other supported agents."
                      status="Awaiting connections"
                      onClick={() => setSection("AI Agents")}
                    />
                    <Module
                      icon="◈"
                      title="AI Providers"
                      description="Browse model options and configure the single Open Connect gateway."
                      status="Gateway authorization required"
                      onClick={() => setSection("AI Providers")}
                    />
                    <Module
                      icon="▤"
                      title="AI Knowledge"
                      description="Organize project documents, training materials, retrieval and citations."
                      status="Ready for sources"
                      onClick={() => setSection("AI Knowledge")}
                    />
                    <Module
                      icon="⌘"
                      title="AI Integrations"
                      description="Manage MCP servers, APIs, plugins and tool connections."
                      status="No integrations connected"
                      onClick={() => setSection("AI Integrations")}
                    />
                    <Module
                      icon="▦"
                      title="AI Operations"
                      description="Plan tasks, coordinate agents, review execution and approvals."
                      status="No active tasks"
                      onClick={() => setSection("AI Operations")}
                    />
                    <Module
                      icon="⬡"
                      title="Security & Access"
                      description="Set project boundaries, scopes, policies and audit requirements."
                      status="Setup required"
                      onClick={() => setSection("Security & Access")}
                    />
                  </div>
                </>
              )}
              {workspaces.length > 1 && (
                <section className="other-workspaces">
                  <div className="eyebrow">YOUR WORKSPACES</div>
                  {workspaces.map((workspace) => (
                    <button
                      key={workspace.id}
                      className={`workspace-row ${activeId === workspace.id ? "selected" : ""}`}
                      onClick={() => setActiveId(workspace.id)}
                    >
                      <span className="workspace-avatar">
                        {workspace.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span>
                        <strong>{workspace.name}</strong>
                        <small>{workspace.description || "Personal workspace"}</small>
                      </span>
                      <span className="row-arrow">→</span>
                    </button>
                  ))}
                </section>
              )}
            </>
          ) : (
            <ModulePage section={section} onBack={() => setSection("Overview")} />
          )}
        </div>
      </main>

      {createOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCreateOpen(false);
          }}
        >
          <section
            ref={modalRef}
            className="create-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-title"
            tabIndex={-1}
          >
            <button className="modal-close" aria-label="Close" onClick={() => setCreateOpen(false)}>
              ×
            </button>
            <div className="eyebrow accent">NEW WORKSPACE</div>
            <h2 id="create-title">Create a workspace</h2>
            <p className="modal-description">
              Give this workspace a name and a purpose. You can organize projects and AI resources
              inside it next.
            </p>
            <form onSubmit={handleCreate}>
              <label htmlFor="workspace-name">
                Workspace name <span>Required</span>
              </label>
              <input
                id="workspace-name"
                autoFocus
                maxLength={64}
                placeholder="e.g. HoopStreet"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <label htmlFor="workspace-description">
                Description <span>Optional</span>
              </label>
              <textarea
                id="workspace-description"
                rows={3}
                maxLength={240}
                placeholder="What will this workspace be used for?"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="modal-note">
                <span>i</span> Saved locally in this browser. Cloud sync becomes available after
                identity and storage are connected.
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={!name.trim()}>
                  Create workspace <span>→</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <b>{icon}</b>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function Module({
  icon,
  title,
  description,
  status,
  onClick,
}: {
  icon: string;
  title: string;
  description: string;
  status: string;
  onClick: () => void;
}) {
  return (
    <button className="module-card" onClick={onClick}>
      <div className="module-card-top">
        <span className="module-icon">{icon}</span>
        <span className="module-arrow">↗</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="module-status">
        <i className="status-dot muted" />
        {status}
      </div>
    </button>
  );
}

function ModulePage({ section, onBack }: { section: Section; onBack: () => void }) {
  const descriptions: Record<
    Exclude<Section, "Overview">,
    { title: string; description: string; items: string[]; status: string }
  > = {
    "AI Agents": {
      title: "Your agent registry",
      description:
        "Connect supported coding and general-purpose agents through verified APIs, MCP endpoints or the local desktop bridge.",
      items: agentNames,
      status: "Not connected · adapter verification required",
    },
    "AI Providers": {
      title: "One gateway. Multiple models.",
      description:
        "Use Open Connect as the single API base URL. Free-only routing remains the default; paid fallbacks are disabled.",
      items: [
        "Open Connect Gateway",
        "Free model catalog",
        "Provider adapters",
        "Model routing policies",
      ],
      status: "Authorization required · no provider secrets configured",
    },
    "AI Knowledge": {
      title: "Project-scoped knowledge",
      description:
        "Prepare documents, code repositories, training materials and approved references for retrieval-augmented generation.",
      items: ["Project documents", "Training materials", "RAG indexes", "Citations and provenance"],
      status: "Storage and ingestion not configured",
    },
    "AI Integrations": {
      title: "Tools and integrations",
      description: "Connect tools using least-privilege scopes and verified interfaces.",
      items: ["MCP servers", "REST APIs", "Plugins and skills", "Automation webhooks"],
      status: "No authorized integrations",
    },
    Marketplace: {
      title: "Open Connect Marketplace",
      description:
        "Discover the canonical Open Connect catalog for verified skills, MCP servers, tools, plugins, agents, prompts and toolkits. This workspace links to the source catalog rather than creating a duplicate.",
      items: [
        "Verified skills and agent instructions",
        "MCP servers and tool adapters",
        "Plugins and reusable tools",
        "Agents, prompts and toolkits",
      ],
      status:
        "Catalog access is available on open-connect.site; Cloudflare data migration is a separate backend phase",
    },
    "AI Operations": {
      title: "Tasks and orchestration",
      description:
        "Coordinate multi-agent tasks with bounded execution, independent QA, approvals and audit trails.",
      items: [
        "Task queue",
        "Supervisor and planner",
        "Specialist delegation",
        "Independent QA and approvals",
      ],
      status: "Execution disabled until policy and adapters are configured",
    },
    "Security & Access": {
      title: "Governance by default",
      description:
        "Keep workspaces isolated and credentials server-side. No unapproved spend or unreviewed consequential actions.",
      items: [
        "Workspace membership",
        "Project-scoped credentials",
        "Capability scopes",
        "Audit and retention policies",
      ],
      status: "Identity provider connection required",
    },
  };
  const detail = descriptions[section as Exclude<Section, "Overview">];
  return (
    <div className="module-page">
      <button className="back-link" onClick={onBack}>
        ← Back to overview
      </button>
      <div className="eyebrow accent">WORKSPACE MODULE</div>
      <h1>{detail.title}</h1>
      <p className="module-page-intro">{detail.description}</p>
      <div className="module-page-card">
        <div className="eyebrow">CONFIGURATION CHECKLIST</div>
        {detail.items.map((item) => (
          <div className="check-row" key={item}>
            <span className="check-empty" />
            <span>{item}</span>
            <span className="check-state">Not configured</span>
          </div>
        ))}
        <div className="module-page-status">
          <i className="status-dot muted" />
          {detail.status}
        </div>
      </div>
      {section === "Marketplace" ? (
        <a
          className="primary-button marketplace-link"
          href="https://open-connect.site/resources"
          target="_blank"
          rel="noreferrer"
        >
          Open Open Connect Marketplace ↗
        </a>
      ) : null}
      <p className="module-page-footnote">
        This module is visible as part of the workspace control plane. Its external operations
        remain disabled until the required connection, authorization and persistence layers are
        verified.
      </p>
    </div>
  );
}
