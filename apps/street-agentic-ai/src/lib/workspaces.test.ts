import { describe, expect, it } from "vitest";
import {
  createWorkspace,
  listWorkspaces,
  renameWorkspace,
  archiveWorkspace,
  parseWorkspaceSnapshot,
  type StorageLike,
} from "./workspaces";

function memoryStorage(): StorageLike {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

describe("workspace persistence", () => {
  it("parses a persisted snapshot safely and excludes archived workspaces", () => {
    const raw = JSON.stringify([
      {
        id: "active",
        name: "Active",
        description: "",
        createdAt: "now",
        updatedAt: "now",
        archivedAt: null,
      },
      {
        id: "archived",
        name: "Archived",
        description: "",
        createdAt: "now",
        updatedAt: "now",
        archivedAt: "later",
      },
      { id: 7, name: "Invalid" },
    ]);

    expect(parseWorkspaceSnapshot(raw).map((workspace) => workspace.id)).toEqual(["active"]);
    expect(parseWorkspaceSnapshot("not-json")).toEqual([]);
    expect(parseWorkspaceSnapshot(null)).toEqual([]);
  });

  it("creates a named workspace and persists it for the next read", () => {
    const storage = memoryStorage();
    const created = createWorkspace(
      storage,
      { name: "HoopStreet", description: "Business workspace" },
      () => "ws_001",
      () => "2026-12-20T10:00:00.000Z",
    );

    expect(created).toMatchObject({
      id: "ws_001",
      name: "HoopStreet",
      description: "Business workspace",
      archivedAt: null,
    });
    expect(listWorkspaces(storage)).toEqual([created]);
  });

  it("rejects blank names instead of creating unusable workspaces", () => {
    expect(() => createWorkspace(memoryStorage(), { name: "   " })).toThrow(
      "Workspace name is required",
    );
  });

  it("propagates archive storage failures without claiming the workspace was archived", () => {
    const storage: StorageLike = {
      getItem: () =>
        JSON.stringify([
          {
            id: "ws_001",
            name: "Open Connect",
            description: "",
            createdAt: "now",
            updatedAt: "now",
            archivedAt: null,
          },
        ]),
      setItem: () => {
        throw new Error("Storage is full");
      },
    };

    expect(() => archiveWorkspace(storage, "ws_001")).toThrow("Storage is full");
  });

  it("renames and archives only the requested workspace", () => {
    const storage = memoryStorage();
    const first = createWorkspace(storage, { name: "Open Connect" }, () => "ws_001");
    const second = createWorkspace(storage, { name: "HoopStreet" }, () => "ws_002");

    renameWorkspace(storage, first.id, "Open Connect HQ");
    archiveWorkspace(storage, first.id, "2026-12-20T11:00:00.000Z");

    expect(listWorkspaces(storage)).toEqual([second]);
  });
});
