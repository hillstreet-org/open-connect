"""Verify the production Clerk MCP gateway's public OAuth contract."""

import json
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

RESOURCE = "https://mcp.open-connect.site/mcp"
METADATA = "https://mcp.open-connect.site/.well-known/oauth-protected-resource/mcp"
ISSUER = "https://clerk.open-connect.site"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request(url, method="GET", headers=None, data=None):
    opener = build_opener(NoRedirect())
    request_headers = {"User-Agent": "Open-Connect deploy verification", **(headers or {})}
    try:
        return opener.open(Request(url, data=data, headers=request_headers, method=method), timeout=15)
    except HTTPError as response:
        return response


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_metadata(url):
    with request(url) as response:
        require(response.status == 200, f"{url} returned HTTP {response.status}")
        return json.load(response)


def main():
    headers = {
        "Accept": "application/json, text/event-stream",
        "Content-Type": "application/json",
    }
    payload = b'{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
    with request(RESOURCE, "POST", headers, payload) as response:
        require(response.status == 401, f"Anonymous MCP request returned HTTP {response.status}")
        challenge = response.headers.get("WWW-Authenticate", "")
        require(
            challenge.startswith("Bearer ") and f'resource_metadata="{METADATA}"' in challenge,
            "MCP challenge did not advertise the production protected-resource metadata URL",
        )

    metadata = read_metadata(METADATA)
    require(metadata.get("resource") == RESOURCE, "Protected-resource audience mismatch")
    require(metadata.get("authorization_servers") == [ISSUER], "Clerk authorization server mismatch")

    discovery = read_metadata(f"{ISSUER}/.well-known/oauth-authorization-server")
    require(discovery.get("issuer") == ISSUER, "Clerk issuer mismatch")
    require("S256" in discovery.get("code_challenge_methods_supported", []), "Clerk PKCE S256 missing")

    preflight = {"Origin": "https://open-connect.site", "Access-Control-Request-Method": "POST"}
    with request(RESOURCE, "OPTIONS", preflight) as response:
        require(response.status == 204, f"MCP preflight returned HTTP {response.status}")
        methods = response.headers.get("Access-Control-Allow-Methods", "")
        require("POST" in [method.strip() for method in methods.split(",")], "MCP preflight did not allow POST")
        require(
            response.headers.get("Access-Control-Allow-Origin") in ("*", preflight["Origin"]),
            "MCP preflight did not allow the site origin",
        )

    print("MCP gateway challenge, resource audience, Clerk discovery, PKCE, and CORS passed.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from error
