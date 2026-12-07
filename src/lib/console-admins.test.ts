import { afterEach, expect, test } from "bun:test";
import { consoleAdminIds, isConsoleAdmin, primaryOwnerId } from "./console-admins";

const KEYS = [
  "OPEN_CONNECT_CLERK_OWNER_ID",
  "OPEN_CONNECT_CLERK_ADMIN_IDS",
  "OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS",
] as const;

const saved = { ...process.env };

afterEach(() => {
  for (const key of KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("owner + extra admins union, comma-separated, trimmed", () => {
  process.env["OPEN_CONNECT_CLERK_OWNER_ID"] = "user_owner";
  process.env["OPEN_CONNECT_CLERK_ADMIN_IDS"] = " user_admin1 , user_admin2 ,";
  delete process.env["OPEN_CONNECT_CLERK_ADDITIONAL_ADMINS"];
  expect(consoleAdminIds()).toEqual(["user_owner", "user_admin1", "user_admin2"]);
  expect(isConsoleAdmin("user_admin1")).toBe(true);
  expect(isConsoleAdmin("user_nobody")).toBe(false);
  expect(isConsoleAdmin(null)).toBe(false);
  expect(isConsoleAdmin(undefined)).toBe(false);
  expect(primaryOwnerId()).toBe("user_owner");
});

test("no config → no admins", () => {
  for (const key of KEYS) delete process.env[key];
  expect(consoleAdminIds()).toEqual([]);
  expect(isConsoleAdmin("user_owner")).toBe(false);
  expect(primaryOwnerId()).toBeNull();
});
