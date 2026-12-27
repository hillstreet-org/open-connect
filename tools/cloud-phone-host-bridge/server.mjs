import http from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);
const ADB = process.env.ADB_BIN || "/Users/skylim/.local/bin/adb";
const PORT = Number(process.env.PORT || 8787);
const HOST = "127.0.0.1";
const KEYS = Object.freeze({
  HOME: "3",
  BACK: "4",
  ENTER: "66",
  APP_SWITCH: "187",
  VOLUME_UP: "24",
  VOLUME_DOWN: "25",
  POWER: "26",
});
const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>Open Connect · Cloud Phone</title>
<style>
:root{color-scheme:dark;font:14px system-ui;background:#090d16;color:#e8edf7}*{box-sizing:border-box}body{margin:0}header{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid #263247;background:#111827;position:sticky;top:0}h1{font-size:17px;margin:0}.sub{font-size:12px;color:#9aa8bd;margin-top:4px}main{max-width:1120px;margin:auto;padding:20px;display:grid;grid-template-columns:minmax(280px,1fr) 280px;gap:20px}.screen-wrap{background:#111827;border:1px solid #263247;border-radius:18px;padding:12px;min-height:420px;display:flex;justify-content:center;align-items:center}.screen{max-height:78vh;max-width:100%;object-fit:contain;touch-action:none;border-radius:8px;background:#05070b}.panel{display:flex;flex-direction:column;gap:12px}.card{background:#111827;border:1px solid #263247;border-radius:14px;padding:14px}.status{font-size:12px;color:#9aa8bd;line-height:1.6}.actions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}button{background:#263449;color:#f1f5fb;border:1px solid #3a4b65;border-radius:9px;padding:10px 8px;font:inherit;cursor:pointer}button:active{background:#385276}input{width:100%;padding:11px;border-radius:9px;border:1px solid #3a4b65;background:#090d16;color:white;font:inherit}.row{display:flex;gap:8px}.row button{white-space:nowrap}.muted{color:#8fa0b8;font-size:12px}.offline{color:#f0b45c}.online{color:#71d6a2}@media(max-width:760px){main{grid-template-columns:1fr;padding:12px}.screen-wrap{min-height:300px}.screen{max-height:65vh}header{padding:12px}}
</style></head><body>
<header><div><h1>Open Connect · Cloud Phone</h1><div class="sub">Owner-protected Android device session</div></div><div id="state" class="muted">Connecting…</div></header>
<main><section><div class="screen-wrap"><img id="screen" class="screen" alt="Live Android screen" src="/api/stream"></div><p class="muted">Tap or drag on the screen to interact. Streaming uses a low-overhead live screenshot transport.</p></section>
<aside class="panel"><div class="card"><strong>Device status</strong><div id="details" class="status">Checking Android bridge…</div></div>
<div class="card"><strong>Navigation</strong><div class="actions" style="margin-top:10px"><button data-key="BACK">Back</button><button data-key="HOME">Home</button><button data-key="APP_SWITCH">Recent</button><button data-key="VOLUME_DOWN">Vol −</button><button data-key="VOLUME_UP">Vol +</button><button data-key="POWER">Power</button></div></div>
<div class="card"><strong>Keyboard input</strong><form id="textform" class="row" style="margin-top:10px"><input id="text" maxlength="200" autocomplete="off" placeholder="Type on phone…"><button>Send</button></form><div class="muted" style="margin-top:8px">Text is sent only to the enrolled Android device.</div></div>
<div class="card"><strong>Session controls</strong><div class="row" style="margin-top:10px"><button id="refresh">Reconnect stream</button><button id="statusRefresh">Refresh status</button></div></div></aside></main>
<script>
const $=s=>document.querySelector(s), img=$("#screen");
async function api(path,body){const r=await fetch(path,{method:body?"POST":"GET",headers:body?{"content-type":"application/json"}:{},body:body?JSON.stringify(body):undefined,cache:"no-store"});if(!r.ok)throw new Error((await r.text()).slice(0,180)||r.statusText);return r.json().catch(()=>({ok:true}));}
async function status(){try{const s=await api("/api/status");$("#state").textContent=s.online?"Online":"Waiting for device";$("#state").className=s.online?"online":"offline";$("#details").textContent=s.online?[s.model||"Android device", "Android "+(s.androidVersion||"—"), (s.width&&s.height)?s.width+" × "+s.height:"Display ready", "ADB: "+s.serial].join("\n"):"No authorized Android device is connected to this host.";$("#details").style.whiteSpace="pre-line";}catch(e){$("#state").textContent="Bridge unavailable";$("#state").className="offline";$("#details").textContent=e.message;}}
async function input(v){try{await api("/api/input",v)}catch(e){$("#details").textContent=e.message;}}
document.querySelectorAll("[data-key]").forEach(b=>b.addEventListener("click",()=>input({type:"key",key:b.dataset.key})));
$("#textform").addEventListener("submit",e=>{e.preventDefault();const t=$("#text").value;if(t){input({type:"text",text:t});$("#text").value="";}});
let start=null;img.addEventListener("pointerdown",e=>{const r=img.getBoundingClientRect();start={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,t:Date.now()};img.setPointerCapture(e.pointerId);});
img.addEventListener("pointerup",e=>{if(!start)return;const r=img.getBoundingClientRect(),end={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};const dist=Math.hypot(end.x-start.x,end.y-start.y);if(dist>.025)input({type:"swipe",x1:start.x,y1:start.y,x2:end.x,y2:end.y,duration:Math.min(1000,Math.max(100,Date.now()-start.t))});else input({type:"tap",x:end.x,y:end.y});start=null;});
$("#refresh").onclick=()=>{img.src="/api/stream?t="+Date.now();status();};$("#statusRefresh").onclick=status;status();setInterval(status,5000);
</script></body></html>`;

async function run(args, timeout = 8000) {
  return exec(ADB, args, { timeout, maxBuffer: 24 * 1024 * 1024, encoding: "buffer" });
}
async function devices() {
  const { stdout } = await run(["devices", "-l"]);
  return stdout
    .toString()
    .split(/\r?\n/)
    .slice(1)
    .map((x) => x.trim())
    .filter((x) => x && /\sdevice(?:\s|$)/.test(x))
    .map((x) => ({ serial: x.split(/\s+/)[0], raw: x }));
}
async function selected() {
  const list = await devices();
  const preferred = process.env.ADB_SERIAL;
  return preferred
    ? list.find((d) => d.serial === preferred) || null
    : list.find((d) => !d.serial.startsWith("emulator-")) || list[0] || null;
}
async function status() {
  const d = await selected();
  if (!d) return { online: false, serial: null };
  const [model, version, size] = await Promise.all([
    run(["-s", d.serial, "shell", "getprop", "ro.product.model"])
      .then((x) => x.stdout.toString().trim())
      .catch(() => ""),
    run(["-s", d.serial, "shell", "getprop", "ro.build.version.release"])
      .then((x) => x.stdout.toString().trim())
      .catch(() => ""),
    run(["-s", d.serial, "shell", "wm", "size"])
      .then((x) => x.stdout.toString())
      .catch(() => ""),
  ]);
  const m = size.match(/(?:Physical|Override) size:\s*(\d+)x(\d+)/);
  return {
    online: true,
    serial: d.serial,
    model,
    androidVersion: version,
    width: m ? Number(m[1]) : 1080,
    height: m ? Number(m[2]) : 1920,
  };
}
async function frame() {
  const d = await selected();
  if (!d) throw new Error("No Android device is connected.");
  const { stdout } = await run(["-s", d.serial, "exec-out", "screencap", "-p"], 10000);
  if (!stdout?.length) throw new Error("Android screen capture returned no data.");
  return stdout;
}
function send(res, code, data) {
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(JSON.stringify(data));
}
async function body(req) {
  let data = "";
  for await (const c of req) {
    data += c;
    if (data.length > 4096) throw new Error("Request too large.");
  }
  return JSON.parse(data || "{}");
}
async function control(v) {
  const s = await status();
  if (!s.online) throw new Error("No Android device is connected.");
  const base = ["-s", s.serial, "shell", "input"];
  if (v.type === "tap") {
    const x = Math.round(Number(v.x) * s.width),
      y = Math.round(Number(v.y) * s.height);
    if (![x, y].every(Number.isFinite) || x < 0 || y < 0 || x >= s.width || y >= s.height)
      throw new Error("Tap coordinates are outside the device screen.");
    await run([...base, "tap", String(x), String(y)]);
  } else if (v.type === "swipe") {
    const p = [v.x1, v.y1, v.x2, v.y2].map(Number);
    if (!p.every((n) => Number.isFinite(n) && n >= 0 && n <= 1))
      throw new Error("Invalid swipe coordinates.");
    const xy = [
      Math.round(p[0] * s.width),
      Math.round(p[1] * s.height),
      Math.round(p[2] * s.width),
      Math.round(p[3] * s.height),
    ];
    const duration = Math.max(100, Math.min(1000, Number(v.duration) || 300));
    await run([...base, "swipe", ...xy.map(String), String(duration)]);
  } else if (v.type === "key" && Object.hasOwn(KEYS, v.key)) {
    await run([...base, "keyevent", KEYS[v.key]]);
  } else if (
    v.type === "text" &&
    typeof v.text === "string" &&
    v.text.length > 0 &&
    v.text.length <= 200
  ) {
    const text = encodeURIComponent(v.text).replace(/%20/g, "%s");
    await run([...base, "text", text]);
  } else throw new Error("Unsupported or invalid input command.");
}
let streamCount = 0;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("referrer-policy", "no-referrer");
  res.setHeader("cache-control", "no-store");
  res.setHeader(
    "content-security-policy",
    "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors https://open-connect.site https://admin.open-connect.site",
  );
  try {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(PAGE);
    }
    if (req.method === "GET" && url.pathname === "/health")
      return send(res, 200, {
        ok: true,
        service: "open-connect-cloud-phone-host",
        bind: HOST,
        port: PORT,
      });
    if (req.method === "GET" && url.pathname === "/api/status")
      return send(res, 200, await status());
    if (req.method === "GET" && url.pathname === "/api/frame") {
      const b = await frame();
      res.writeHead(200, { "content-type": "image/png" });
      return res.end(b);
    }
    if (req.method === "GET" && url.pathname === "/api/stream") {
      if (streamCount >= 2) return send(res, 429, { error: "Stream viewer limit reached." });
      streamCount++;
      res.writeHead(200, {
        "content-type": "multipart/x-mixed-replace; boundary=ocframe",
        "cache-control": "no-store",
        connection: "keep-alive",
      });
      let active = true;
      res.on("close", () => {
        active = false;
        streamCount = Math.max(0, streamCount - 1);
      });
      while (active) {
        try {
          const b = await frame();
          if (!active) break;
          res.write(
            "--ocframe\r\nContent-Type: image/png\r\nContent-Length: " + b.length + "\r\n\r\n",
          );
          res.write(b);
          res.write("\r\n");
        } catch {
          if (active) {
            res.write("--ocframe\r\nContent-Type: text/plain\r\n\r\nDevice offline\r\n");
          }
          break;
        }
        await new Promise((r) => setTimeout(r, 500));
      }
      if (!res.writableEnded) res.end();
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/input") {
      await control(await body(req));
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: "Not found" });
  } catch (e) {
    return send(res, 400, { error: e.message || "Request failed" });
  }
});
server.listen(PORT, HOST, () =>
  console.log(
    `Open Connect Cloud Phone host bridge listening on http://${HOST}:${server.address().port}`,
  ),
);
server.on("error", (e) => {
  console.error(e);
  process.exit(1);
});
