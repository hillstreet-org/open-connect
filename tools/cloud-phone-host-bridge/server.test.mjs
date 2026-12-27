import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { createServer } from "node:net";

async function freePort() {
  const s = createServer();
  await new Promise((resolve) => s.listen(0, "127.0.0.1", resolve));
  const port = s.address().port;
  await new Promise((resolve) => s.close(resolve));
  return port;
}

async function waitFor(url, child) {
  const end = Date.now() + 8000;
  while (Date.now() < end) {
    if (child.exitCode !== null) throw new Error("Bridge exited before startup.");
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Bridge did not become ready.");
}

test("host bridge exposes status, screenshot, stream and constrained input", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "open-connect-phone-"));
  const fakeAdb = join(dir, "fake-adb.sh");
  const port = await freePort();
  await writeFile(
    fakeAdb,
    [
      "#!/bin/sh",
      'case "$*" in',
      '  "devices -l") printf "List of devices attached\\nemulator-5554 device product:phone model:Pixel_8\\nredmi-a5-usb device product:phone model:Redmi_A5\\n" ;;',
      '  *"redmi-a5-usb"*"getprop ro.product.model"*) echo "Redmi A5" ;;',
      '  *"getprop ro.product.model"*) echo "Pixel_8" ;;',
      '  *"getprop ro.build.version.release"*) echo "15" ;;',
      '  *"wm size"*) echo "Physical size: 1080x2400" ;;',
      '  *"exec-out screencap -p"*) printf "\\211PNG\\r\\n\\032\\nFAKEPNG" ;;',
      '  *"shell input "*) exit 0 ;;',
      "  *) exit 0 ;;",
      "esac",
      "",
    ].join("\n"),
    { mode: 0o700 },
  );

  const child = spawn(process.execPath, [new URL("./server.mjs", import.meta.url).pathname], {
    env: { ...process.env, ADB_BIN: fakeAdb, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout.on("data", (b) => {
    logs += b.toString();
  });
  child.stderr.on("data", (b) => {
    logs += b.toString();
  });
  t.after(async () => {
    child.kill("SIGTERM");
    await new Promise((resolve) => child.once("exit", resolve));
    await rm(dir, { recursive: true, force: true });
  });

  const base = "http://127.0.0.1:" + port;
  await waitFor(base + "/health", child);

  const health = await (await fetch(base + "/health")).json();
  assert.equal(health.ok, true);
  assert.equal(health.bind, "127.0.0.1");

  const status = await (await fetch(base + "/api/status")).json();
  assert.equal(status.online, true);
  assert.equal(status.serial, "redmi-a5-usb");
  assert.equal(status.model, "Redmi A5");
  assert.equal(status.androidVersion, "15");
  assert.equal(status.width, 1080);
  assert.equal(status.height, 2400);

  const frame = await fetch(base + "/api/frame");
  assert.equal(frame.headers.get("content-type"), "image/png");
  assert.equal((await frame.arrayBuffer()).byteLength > 8, true);

  const input = await fetch(base + "/api/input", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "tap", x: 0.5, y: 0.5 }),
  });
  assert.equal(input.status, 200);
  assert.equal((await input.json()).ok, true);

  const invalid = await fetch(base + "/api/input", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "shell", command: "id" }),
  });
  assert.equal(invalid.status, 400);

  const controller = new AbortController();
  const stream = await fetch(base + "/api/stream", { signal: controller.signal });
  assert.match(stream.headers.get("content-type"), /multipart\/x-mixed-replace/);
  const reader = stream.body.getReader();
  const first = await reader.read();
  assert.equal(first.done, false);
  assert.match(new TextDecoder().decode(first.value), /ocframe/);
  controller.abort();
});
