# Open Connect Cloud Phone host bridge

This is the Mac-side Android bridge for the Cloud Phone workspace. It runs on an owner-controlled Mac, uses Android Debug Bridge (ADB), and exposes a same-origin browser console through a Cloudflare Tunnel protected by Cloudflare Access.

## Security model

- The Node service binds to 127.0.0.1 only; it is not exposed on the LAN.
- The public hostname is protected by an owner-only Cloudflare Access allow policy.
- Cloudflare Tunnel forwards phone.open-connect.site to http://localhost:8787.
- The bridge exposes status, screenshot streaming, and a small allow-list of Android input operations. It does not expose arbitrary shell commands or ADB TCP.
- Keep the Mac and Android device under the owner's control. Do not disable Cloudflare Access or bind the bridge to 0.0.0.0.

## Install on macOS

Requirements: Node.js 20+, adb on PATH, and an Android device or emulator that appears in adb devices.

Run tools/cloud-phone-host-bridge/install-macos.sh from the repository root.

The installer copies the service to ~/.local/share/open-connect-cloud-phone, creates a LaunchAgent, and starts it. The LaunchAgent uses caffeinate -s so the host stays awake while connected to AC power.

Optional environment:
- ADB_BIN: absolute path to adb (defaults to the first adb on PATH).
- ADB_SERIAL: pin the bridge to one exact device serial. If unset, a physical Android device is preferred over an emulator; the first device in that class is selected.
- PORT: local port (defaults to 8787).

## Endpoints

- /health: host service health.
- /api/status: online/offline state, model, Android version and display size.
- /api/frame: one PNG screenshot.
- /api/stream: multipart PNG screenshot stream (500 ms interval; maximum two viewers).
- /api/input: validated tap, swipe, allow-listed navigation key, or text input.

The browser console is served at /. The stream is a lightweight screenshot transport; it is not a high-frame-rate WebRTC stream. Do not describe it as 60 FPS.

## Verification

Run curl -fsS http://127.0.0.1:8787/health, curl -fsS http://127.0.0.1:8787/api/status, and adb devices -l.

A successful /health response proves only that the host bridge is running. A device is ready only when /api/status reports online: true, screenshots work, and input actions are verified against the device.

## Free-first operating limits

The bridge itself has no subscription or hosted compute charge. The Mac must remain powered and online. A sleeping, shut down, disconnected, or network-isolated host is not a 24/7 cloud runtime.
