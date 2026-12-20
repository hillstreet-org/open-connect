import { describe, expect, it } from "vitest";
import {
  createWorkspace,
  listWorkspaces,
  renameWorkspace,
  archiveWorkspace,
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

  it("renames and archives only the requested workspace", () => {
    const storage = memoryStorage();
    const first = createWorkspace(storage, { name: "Open Connect" }, () => "ws_001");
    const second = createWorkspace(storage, { name: "HoopStreet" }, () => "ws_002");

    renameWorkspace(storage, first.id, "Open Connect HQ");
    archiveWorkspace(storage, first.id, "2026-12-20T11:00:00.000Z");

    expect(listWorkspaces(storage)).toEqual([second]);
  });
});
