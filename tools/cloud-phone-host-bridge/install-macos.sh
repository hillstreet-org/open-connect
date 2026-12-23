#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
NODE_BIN=$(command -v node || true)
ADB_BIN=${ADB_BIN:-$(command -v adb || true)}
PORT=${PORT:-8787}
DEST="$HOME/.local/share/open-connect-cloud-phone"
LOG="$HOME/Library/Logs/open-connect-cloud-phone"
LABEL="site.openconnect.cloud-phone"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

[ -n "$NODE_BIN" ] || { echo "Node.js 20+ is required." >&2; exit 1; }
[ -n "$ADB_BIN" ] || { echo "Android Debug Bridge (adb) is required." >&2; exit 1; }
mkdir -p "$DEST" "$LOG" "$HOME/Library/LaunchAgents"
cp "$ROOT/server.mjs" "$DEST/server.mjs"
chmod 700 "$DEST"
chmod 600 "$DEST/server.mjs"

cat > "$PLIST" <<PLIST_EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$LABEL</string>
<key>ProgramArguments</key><array>
<string>/usr/bin/caffeinate</string><string>-s</string>
<string>$NODE_BIN</string><string>$DEST/server.mjs</string>
</array>
<key>EnvironmentVariables</key><dict>
<key>ADB_BIN</key><string>$ADB_BIN</string>
<key>PORT</key><string>$PORT</string>
</dict>
<key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>ThrottleInterval</key><integer>10</integer>
<key>StandardOutPath</key><string>$LOG/bridge.log</string>
<key>StandardErrorPath</key><string>$LOG/bridge-error.log</string>
</dict></plist>
PLIST_EOF

plutil -lint "$PLIST"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
launchctl kickstart -k "gui/$(id -u)/$LABEL"
sleep 2
curl -fsS "http://127.0.0.1:$PORT/health"
printf '\nBridge installed. Verify Android enrollment with: %s devices -l\n' "$ADB_BIN"
