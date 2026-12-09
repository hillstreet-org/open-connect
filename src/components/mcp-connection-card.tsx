import { useState } from "react";
import { testMcpConnection } from "@/lib/mcp-connection-test";
import { CLERK_MCP_ENDPOINT } from "@/lib/mcp-oauth-contract";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function McpConnectionCard({ freshKey }: { freshKey: string | null }) {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  async function test() {
    setBusy(true);
    setResult("");
    try {
      const checked = await testMcpConnection(freshKey || token);
      setResult(
        `Connection verified: initialization succeeded and ${checked.toolCount} tools discovered. ChatGPT installation is a separate step.`,
      );
    } catch (error) {
      setResult(
        error instanceof Error && !["TypeError", "TimeoutError", "AbortError"].includes(error.name)
          ? error.message
          : "Could not reach MCP. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
      setToken("");
    }
  }
  return (
    <Card className="shadow-panel">
      <CardHeader>
        <CardTitle className="text-base">Connect ChatGPT & MCP clients</CardTitle>
        <CardDescription>Connect ChatGPT with Clerk OAuth or test a developer key.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p>ChatGPT MCP server URL</p>
        <code className="block break-all rounded-md bg-muted p-3">{CLERK_MCP_ENDPOINT}</code>
        <ol className="list-decimal space-y-1 pl-5">
          <li>
            In ChatGPT Settings, open Security and login and enable Developer mode if available.
          </li>
          <li>Create a custom app with the MCP server URL above and choose OAuth.</li>
          <li>Sign in with Clerk, approve access, and select the new app in a conversation.</li>
        </ol>
        <a
          href="https://developers.openai.com/plugins/deploy/connect-chatgpt"
          target="_blank"
          rel="noreferrer"
          className="inline-block text-primary underline"
        >
          ChatGPT connection instructions
        </a>
        <p className="font-medium">Developer API key test</p>
        {freshKey ? (
          <p>The test uses your newly created key.</p>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="mcp-test-key">API key to test</Label>
            <Input
              id="mcp-test-key"
              type="password"
              autoComplete="off"
              value={token}
              onChange={(event) => {
                setToken(event.target.value);
                setResult("");
              }}
              placeholder="oc_live_…"
              disabled={busy}
            />
          </div>
        )}
        <Button onClick={() => void test()} disabled={busy || !(freshKey || token.trim())}>
          {busy ? "Testing connection…" : "Test MCP connection"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Tests initialization and tool discovery only. The key is sent to mcp.open-connect.site/mcp and
          is not saved by this test.
        </p>
        <p role="status" aria-live="polite">
          {result}
        </p>
      </CardContent>
    </Card>
  );
}
