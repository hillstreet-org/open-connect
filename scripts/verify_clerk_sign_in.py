"""Check production login redirects without submitting credentials."""

from http.client import HTTPSConnection
from urllib.parse import parse_qs, urlsplit

PORTAL = "accounts.open-connect.site"
ADMIN_HOST = "admin.open-connect.site"
ACCESS_HOST = "hillstreet-identity.cloudflareaccess.com"
CHECKS = (
    ("open-connect.site", "/auth", "/sign-in", "https://open-connect.site/dashboard"),
    ("open-connect.site", "/sign-in", "/sign-in", "https://open-connect.site/dashboard"),
    ("open-connect.site", "/sign-up", "/sign-up", "https://open-connect.site/dashboard"),
)


def is_admin_access_redirect(status, location):
    destination = urlsplit(location)
    return (
        status == 302
        and destination.scheme == "https"
        and destination.netloc == ACCESS_HOST
        and destination.path == f"/cdn-cgi/access/login/{ADMIN_HOST}"
    )


def verify_admin_access():
    failures = []
    for route in ("/", "/sign-in", "/sign-up", "/admin"):
        connection = HTTPSConnection(ADMIN_HOST, timeout=15)
        try:
            connection.request("GET", route, headers={"User-Agent": "Open-Connect deploy verification"})
            response = connection.getresponse()
            if is_admin_access_redirect(response.status, response.getheader("Location") or ""):
                print(f"{ADMIN_HOST}{route}: Cloudflare Access challenge verified")
            else:
                failures.append(f"{ADMIN_HOST}{route}: expected Cloudflare Access (HTTP {response.status})")
        except (OSError, ValueError) as error:
            failures.append(f"{ADMIN_HOST}{route}: {type(error).__name__}")
        finally:
            connection.close()
    return failures


def main():
    failures = []
    for host, route, portal_path, return_url in CHECKS:
        connection = HTTPSConnection(host, timeout=15)
        try:
            connection.request("GET", route, headers={"User-Agent": "Open-Connect deploy verification"})
            response = connection.getresponse()
            destination = urlsplit(response.getheader("Location") or "")
            redirect_urls = parse_qs(destination.query).get("redirect_url")
            if (
                response.status != 302
                or destination.scheme != "https"
                or destination.netloc != PORTAL
                or destination.path != portal_path
                or redirect_urls != [return_url]
            ):
                # Report routing differences without including any redirect tokens or queries.
                failures.append(
                    f"{host}{route}: unexpected login redirect (HTTP {response.status}); "
                    f"host={destination.hostname or '(relative or absent)'}, "
                    f"expected_path={destination.path == portal_path}, "
                    f"expected_return={redirect_urls == [return_url]}"
                )
            else:
                print(f"{host}{route}: Clerk redirect verified")
        except (OSError, ValueError) as error:
            failures.append(f"{host}{route}: {type(error).__name__}")
        finally:
            connection.close()

    failures.extend(verify_admin_access())
    if failures:
        raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main()
