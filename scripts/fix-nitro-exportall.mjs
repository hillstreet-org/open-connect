/**
 * Postbuild fix for Nitro/rolldown chunk-ordering bugs.
 *
 * Some emitted SSR chunks use top-level bindings (`__exportAll`, CJS
 * interop `import_react`, ...) before their `var` definitions execute,
 * throwing `TypeError: __exportAll is not a function` at module init
 * (500 on every page under Cloudflare Pages). Definitions whose first
 * use precedes them are hoisted to right after the imports, preserving
 * original relative order within each group (helpers first, then CJS
 * interop assignments). Later identical redeclarations reassign the
 * same values, which is harmless. Idempotent via a marker comment.
 */
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

// Production Pages builds emit .output/server; preview builds emit
// dist/_worker.js. Patch whichever exists; never fail the build over it.
const roots = [".output/server", "dist/_worker.js", "dist/server"].filter((dir) => existsSync(dir));
if (!roots.length) {
  console.log("fix-nitro-exportall: no server output directory found, skipping");
  process.exit(0);
}
const marker = "/* fix-nitro-exportall: hoisted helper definitions */";

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (path.endsWith(".mjs")) yield path;
  }
}

/** Extract a top-level `var NAME = ...` block starting at `start` (brace-aware). */
function extractBlock(source, start) {
  let depth = 0;
  let seenBrace = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === "{") {
      depth++;
      seenBrace = true;
    } else if (ch === "}") {
      depth--;
      if (seenBrace && depth === 0) {
        const semi = source.indexOf(";", i);
        return source.slice(start, semi === -1 ? i + 1 : semi + 1);
      }
    } else if (ch === ";" && !seenBrace) {
      return source.slice(start, i + 1);
    } else if (ch === "\n" && !seenBrace) {
      // Multi-line expression without braces (call chains): keep scanning
      // until the terminating semicolon at line end.
      const nextSemi = source.indexOf(";", i);
      const nextNl = source.indexOf("\n", i + 1);
      if (nextSemi !== -1 && (nextNl === -1 || nextSemi < nextNl)) continue;
      if (nextSemi !== -1 && source.slice(i + 1, nextSemi).trim().length < 200) continue;
      return source.slice(start, i);
    }
  }
  return source.slice(start);
}

let patched = 0;
for (const file of roots.flatMap((root) => [...walk(root)])) {
  const source = readFileSync(file, "utf8");
  if (source.includes(marker)) continue;

  const lines = source.split("\n");
  // Insertion point: after the leading import block only. Never scan past
  // executable code (a trailing `export {}` is not an insertion point);
  // import-free chunks insert at the very top (index 0).
  let insertAfter = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*import\b/.test(line)) {
      insertAfter = i;
      continue;
    }
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("//") || trimmed.startsWith("/*")) continue;
    break;
  }

  // Affected = any helper/interop used before its definition. Hoisting must
  // be transitive (hoisted __exportAll itself calls __defProp at runtime),
  // so once a chunk is affected, hoist ALL helper + interop definitions.
  let affected = false;
  const seenNames = new Set();
  for (const match of source.matchAll(/^var (__\w+|import_\w+) =/gm)) {
    const name = match[1];
    if (seenNames.has(name)) continue;
    seenNames.add(name);
    const firstUse = source.indexOf(name);
    if (firstUse !== -1 && firstUse < match.index) {
      affected = true;
      break;
    }
  }
  if (!affected) continue;

  const helpers = [];
  const interops = [];
  const seen = new Set();
  // Names bound by static imports anywhere in the chunk. A CJS interop
  // (`var import_x = __toESM(require_x())`) may only be hoisted when every
  // `require_*` it calls is such an imported binding; hoisting it above a
  // locally bundled `var require_x = __commonJS(...)` factory would run
  // the interop before the factory exists.
  const importedNames = new Set();
  for (const match of source.matchAll(/^\s*import\s*\{([^}]*)\}/gm)) {
    for (const part of match[1].split(",")) {
      const alias = part
        .split(/\s+as\s+/)
        .pop()
        ?.trim();
      if (alias) importedNames.add(alias);
    }
  }
  for (const match of source.matchAll(/^var (__\w+|import_\w+) =/gm)) {
    const name = match[1];
    if (seen.has(name)) continue;
    seen.add(name);
    const block = extractBlock(source, match.index).trim();
    if (!block) continue;
    if (name.startsWith("__")) {
      helpers.push(block);
    } else {
      const required = [...block.matchAll(/\b(require_\w+)\s*\(/g)].map((m) => m[1]);
      if (required.every((req) => importedNames.has(req))) interops.push(block);
    }
  }

  const hoisted = [...helpers, ...interops];
  if (!hoisted.length) continue;

  lines.splice(insertAfter + 1, 0, marker, ...hoisted);
  writeFileSync(file, lines.join("\n"));
  patched++;
  console.log(
    `fix-nitro-exportall: hoisted ${helpers.length} helper(s) + ${interops.length} interop(s) in ${file}`,
  );
}
console.log(`fix-nitro-exportall: patched ${patched} file(s)`);
