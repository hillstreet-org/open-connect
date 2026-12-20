export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type Workspace = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
};

const STORAGE_KEY = "street-agentic-ai.workspaces.v1";

export function parseWorkspaceSnapshot(raw: string | null): Workspace[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .filter(
        (item): item is Workspace =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.description === "string" &&
          typeof item.createdAt === "string" &&
          typeof item.updatedAt === "string" &&
          (item.archivedAt === null || typeof item.archivedAt === "string"),
      )
      .filter((workspace) => workspace.archivedAt === null);
  } catch {
    return [];
  }
}

function read(storage: StorageLike): Workspace[] {
  return parseWorkspaceSnapshot(storage.getItem(STORAGE_KEY));
}

export function subscribeToWorkspaces(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener("street-agentic-ai:workspaces-change", onChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("street-agentic-ai:workspaces-change", onChange);
  };
}

export function getWorkspaceSnapshot(): string | null {
  return typeof window === "undefined" ? null : window.localStorage.getItem(STORAGE_KEY);
}

function write(storage: StorageLike, workspaces: Workspace[]) {
  storage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
  if (typeof window !== "undefined" && storage === window.localStorage) {
    window.dispatchEvent(new Event("street-agentic-ai:workspaces-change"));
  }
}

export function listWorkspaces(storage: StorageLike): Workspace[] {
  return read(storage);
}

export function createWorkspace(
  storage: StorageLike,
  input: { name: string; description?: string },
  id: () => string = () => crypto.randomUUID(),
  now: () => string = () => new Date().toISOString(),
): Workspace {
  const name = input.name.trim();
  if (!name) throw new Error("Workspace name is required");
  if (name.length > 64) throw new Error("Workspace name must be 64 characters or fewer");
  const timestamp = now();
  const workspace: Workspace = {
    id: id(),
    name,
    description: input.description?.trim() ?? "",
    createdAt: timestamp,
    updatedAt: timestamp,
    archivedAt: null,
  };
  write(storage, [workspace, ...read(storage)]);
  return workspace;
}

export function renameWorkspace(
  storage: StorageLike,
  id: string,
  name: string,
  now: () => string = () => new Date().toISOString(),
): void {
  const normalized = name.trim();
  if (!normalized) throw new Error("Workspace name is required");
  if (normalized.length > 64) throw new Error("Workspace name must be 64 characters or fewer");
  const current = read(storage);
  if (!current.some((workspace) => workspace.id === id && workspace.archivedAt === null))
    throw new Error("Workspace not found");
  write(
    storage,
    current.map((workspace) =>
      workspace.id === id ? { ...workspace, name: normalized, updatedAt: now() } : workspace,
    ),
  );
}

export function archiveWorkspace(
  storage: StorageLike,
  id: string,
  at: string = new Date().toISOString(),
): void {
  const current = read(storage);
  if (!current.some((workspace) => workspace.id === id && workspace.archivedAt === null))
    throw new Error("Workspace not found");
  write(
    storage,
    current.map((workspace) =>
      workspace.id === id ? { ...workspace, archivedAt: at, updatedAt: at } : workspace,
    ),
  );
}
