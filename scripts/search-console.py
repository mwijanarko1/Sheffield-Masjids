#!/usr/bin/env python3
"""Fetch Google Search Console data for masjidly.com via the Search Console API.

Docs: https://developers.google.com/webmaster-tools/about (Search Console API)
Runbook: scripts/search-console.md

Authentication (auto-detected, in this order):
  1. GSC_ACCESS_TOKEN                     pre-minted OAuth access token (debugging)
  2. Service-account JSON key             GSC_SERVICE_ACCOUNT_JSON or
                                          GOOGLE_APPLICATION_CREDENTIALS or
                                          ./secrets/gsc-service-account.json
                                          (recommended — see runbook)
  3. OAuth refresh token                  GSC_OAUTH_CLIENT_ID +
                                          GSC_OAUTH_CLIENT_SECRET +
                                          GSC_OAUTH_REFRESH_TOKEN
                                          (mint one with `auth-url` + `exchange-code`)

Values are also read from the repo-root .env.local when present (--no-env to skip).
Scope requested is read-only: https://www.googleapis.com/auth/webmasters.readonly

Examples:
  python3 scripts/search-console.py sites
  python3 scripts/search-console.py performance --start 2026-12-10 --end 2026-12-15 --dimensions none
  python3 scripts/search-console.py performance --dimensions date,query --all-rows --out /tmp/gsc.json
  python3 scripts/search-console.py performance --dimensions page --filter page:contains:/mosques/
  python3 scripts/search-console.py sitemaps
  python3 scripts/search-console.py inspect-url https://masjidly.com/

Stdlib only. RS256 signing uses `cryptography` when installed, else the
`openssl` CLI (present on macOS/Linux).
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta
from pathlib import Path

API_BASE = "https://searchconsole.googleapis.com/v1"
TOKEN_URL = "https://oauth2.googleapis.com/token"
SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
DEFAULT_SITE = "sc-domain:masjidly.com"
DEFAULT_REDIRECT_URI = "http://localhost:8500/"
REPO_ROOT = Path(__file__).resolve().parent.parent


class SetupError(Exception):
    """Local configuration problem (missing credential etc.)."""


class ApiError(Exception):
    """Google API returned an error; message is user-facing."""


# --------------------------------------------------------------------------
# Env-file loading (.env.local by default; never overrides real env vars)
# --------------------------------------------------------------------------


def load_env_file(path: Path) -> None:
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            os.environ.setdefault(key, value)


def pre_scan_env_file(argv: list[str]) -> Path | None:
    """Find --env-file before argparse runs (env supplies argparse defaults)."""
    for i, arg in enumerate(argv):
        if arg == "--env-file" and i + 1 < len(argv):
            return Path(argv[i + 1])
        if arg.startswith("--env-file="):
            return Path(arg.split("=", 1)[1])
    return None


# --------------------------------------------------------------------------
# Auth
# --------------------------------------------------------------------------


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _sign_rs256(message: bytes, pem: str) -> bytes:
    """Sign with RSASSA-PKCS1-v1_5 + SHA-256. cryptography if present, else openssl."""
    try:
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import padding

        key = serialization.load_pem_private_key(pem.encode("utf-8"), password=None)
        return key.sign(message, padding.PKCS1v15(), hashes.SHA256())
    except ImportError:
        pass

    tmp = tempfile.NamedTemporaryFile("w", suffix=".pem", delete=False)
    try:
        os.chmod(tmp.name, 0o600)
        tmp.write(pem)
        tmp.close()
        proc = subprocess.run(
            ["openssl", "dgst", "-sha256", "-sign", tmp.name],
            input=message,
            capture_output=True,
            check=False,
        )
        if proc.returncode != 0:
            raise SetupError(
                "openssl failed to sign the service-account JWT: "
                + proc.stderr.decode("utf-8", "replace").strip()
            )
        return proc.stdout
    finally:
        tmp.close()
        Path(tmp.name).unlink(missing_ok=True)


def _post_form(url: str, params: dict[str, str], timeout: int) -> dict:
    data = urllib.parse.urlencode(params).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        raise ApiError(f"token request failed (HTTP {exc.code}): {detail}") from exc
    except urllib.error.URLError as exc:
        raise ApiError(f"token request failed: {exc.reason}") from exc


def _service_account_token(key_path: Path, timeout: int) -> str:
    try:
        key_data = json.loads(key_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SetupError(f"cannot read service-account key {key_path}: {exc}") from exc
    client_email = key_data.get("client_email", "")
    private_key = key_data.get("private_key", "")
    if not client_email or not private_key:
        raise SetupError(f"{key_path} is not a service-account JSON key (client_email/private_key missing)")

    now = int(time.time())
    header = _b64url(json.dumps({"alg": "RS256", "typ": "JWT"}, separators=(",", ":")).encode())
    claim = _b64url(
        json.dumps(
            {
                "iss": client_email,
                "scope": SCOPE,
                "aud": TOKEN_URL,
                "iat": now,
                "exp": now + 3600,
            },
            separators=(",", ":"),
        ).encode()
    )
    signing_input = f"{header}.{claim}".encode("ascii")
    assertion = f"{header}.{claim}.{_b64url(_sign_rs256(signing_input, private_key))}"

    tokens = _post_form(
        TOKEN_URL,
        {
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": assertion,
        },
        timeout,
    )
    if "access_token" not in tokens:
        raise ApiError(f"token endpoint did not return an access_token: {tokens}")
    return tokens["access_token"]


def _find_service_account_key() -> Path | None:
    for env_name in ("GSC_SERVICE_ACCOUNT_JSON", "GOOGLE_APPLICATION_CREDENTIALS"):
        value = os.environ.get(env_name, "").strip()
        if value:
            return Path(value).expanduser()
    default = REPO_ROOT / "secrets" / "gsc-service-account.json"
    return default if default.is_file() else None


def get_access_token(timeout: int) -> str:
    token = os.environ.get("GSC_ACCESS_TOKEN", "").strip()
    if token:
        return token

    key_path = _find_service_account_key()
    if key_path is not None:
        return _service_account_token(key_path, timeout)

    client_id = os.environ.get("GSC_OAUTH_CLIENT_ID", "").strip()
    client_secret = os.environ.get("GSC_OAUTH_CLIENT_SECRET", "").strip()
    refresh_token = os.environ.get("GSC_OAUTH_REFRESH_TOKEN", "").strip()
    if client_id and client_secret and refresh_token:
        tokens = _post_form(
            TOKEN_URL,
            {
                "grant_type": "refresh_token",
                "client_id": client_id,
                "client_secret": client_secret,
                "refresh_token": refresh_token,
            },
            timeout,
        )
        if "access_token" not in tokens:
            raise ApiError(f"refresh-token exchange did not return an access_token: {tokens}")
        return tokens["access_token"]

    raise SetupError(
        "No Google credentials found. Set one of:\n"
        "  • GSC_SERVICE_ACCOUNT_JSON=<path to service-account key>  (recommended, see scripts/search-console.md)\n"
        "  • GSC_OAUTH_CLIENT_ID + GSC_OAUTH_CLIENT_SECRET + GSC_OAUTH_REFRESH_TOKEN\n"
        "    (mint a refresh token with: search-console.py auth-url, then exchange-code)\n"
        "  • GSC_ACCESS_TOKEN=<short-lived token, for debugging>\n"
        "Put them in the repo-root .env.local (gitignored) or export them in your shell."
    )


# --------------------------------------------------------------------------
# API calls
# --------------------------------------------------------------------------


def api_request(method: str, path: str, token: str, body: dict | None, timeout: int) -> dict:
    url = API_BASE + path
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = resp.read().decode("utf-8")
            return json.loads(payload) if payload.strip() else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        message = detail
        try:
            parsed = json.loads(detail)
            err = parsed.get("error", parsed)
            message = err.get("message", detail)
        except (json.JSONDecodeError, AttributeError):
            pass
        hints = {
            400: "check the site URL, dates and dimension names (see `sites` for valid site URLs).",
            401: "the access token was rejected — re-check the credential in .env.local.",
            403: (
                "either the Search Console API is not enabled on the Google Cloud project "
                "that owns the credential (enable it at "
                "https://console.cloud.google.com/apis/api/searchconsole.googleapis.com/overview), "
                "or the credential has no access to this property — for a service account, add its "
                "email as a user on the Search Console property (Settings -> Users and permissions)."
            ),
            404: "run `sites` to list the properties this credential can see; check --site.",
            429: "quota exceeded — wait and retry (searchAnalytics quota is project-wide).",
        }
        raise ApiError(f"HTTP {exc.code} on {method} {path}: {message}\nHint: {hints.get(exc.code, 'see scripts/search-console.md troubleshooting.')}") from exc
    except urllib.error.URLError as exc:
        raise ApiError(f"request to {url} failed: {exc.reason}") from exc


def site_path(site: str) -> str:
    return "/sites/" + urllib.parse.quote(site, safe="")


# --------------------------------------------------------------------------
# Commands
# --------------------------------------------------------------------------


def emit(payload: dict, out: str | None) -> None:
    text = json.dumps(payload, indent=2, ensure_ascii=False)
    if out:
        path = Path(out)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text + "\n", encoding="utf-8")
        print(f"wrote {path}", file=sys.stderr)
    else:
        print(text)


def cmd_sites(args: argparse.Namespace, token: str) -> None:
    result = api_request("GET", "/sites", token, None, args.timeout)
    emit(result, args.out)


def _parse_filter(spec: str) -> dict:
    # Format: dimension:operator:expression  (expression may contain ':')
    parts = spec.split(":", 2)
    if len(parts) != 3 or not all(parts):
        raise SetupError(f"invalid --filter {spec!r}; expected dimension:operator:expression, e.g. page:contains:/mosques/")
    dimension, operator, expression = parts
    return {"dimension": dimension, "operator": operator, "expression": expression}


def cmd_performance(args: argparse.Namespace, token: str) -> None:
    body: dict = {
        "startDate": args.start,
        "endDate": args.end,
        "type": args.search_type,
        "rowLimit": args.row_limit,
    }
    if args.dimensions.strip().lower() != "none":
        body["dimensions"] = [d.strip() for d in args.dimensions.split(",") if d.strip()]
    if args.aggregation_type != "auto":
        body["aggregationType"] = args.aggregation_type
    if args.filters:
        body["dimensionFilterGroups"] = [{"filters": [_parse_filter(f) for f in args.filters]}]

    if not 1 <= args.row_limit <= 25_000:
        raise SetupError("--row-limit must be between 1 and 25000")

    rows: list[dict] = []
    start_row = args.start_row
    while True:
        body["startRow"] = start_row
        result = api_request("POST", f"{site_path(args.site)}/searchAnalytics/query", token, body, args.timeout)
        page_rows = result.get("rows", [])
        rows.extend(page_rows)
        if not args.all_rows or len(page_rows) < args.row_limit:
            break
        start_row += len(page_rows)
        if start_row >= 250_000:  # hard safety stop; API caps at 25k rows per request anyway
            break
        print(f"... fetched {start_row} rows, continuing", file=sys.stderr)

    clicks = sum(r.get("clicks", 0) for r in rows)
    impressions = sum(r.get("impressions", 0) for r in rows)
    weighted_pos = (
        sum(r.get("position", 0) * r.get("impressions", 0) for r in rows) / impressions if impressions else 0.0
    )
    ctr = (clicks / impressions * 100) if impressions else 0.0
    print(
        f"{args.site} {args.start}..{args.end} type={args.search_type} rows={len(rows)} "
        f"clicks={clicks} impressions={impressions} ctr={ctr:.2f}% avg_position={weighted_pos:.1f}",
        file=sys.stderr,
    )
    emit(
        {
            "siteUrl": args.site,
            "startDate": args.start,
            "endDate": args.end,
            "type": args.search_type,
            "dimensions": body.get("dimensions", []),
            "rows": rows,
        },
        args.out,
    )


def cmd_sitemaps(args: argparse.Namespace, token: str) -> None:
    path = f"{site_path(args.site)}/sitemaps"
    if args.feedpath:
        path += "/" + urllib.parse.quote(args.feedpath, safe="")
    result = api_request("GET", path, token, None, args.timeout)
    emit(result, args.out)


def cmd_inspect_url(args: argparse.Namespace, token: str) -> None:
    body = {"inspectionUrl": args.url, "siteUrl": args.site, "languageCode": args.lang}
    result = api_request("POST", "/urlInspection/index/inspect", token, body, args.timeout)
    emit(result, args.out)


def cmd_auth_url(args: argparse.Namespace) -> None:
    client_id = os.environ.get("GSC_OAUTH_CLIENT_ID", "").strip()
    if not client_id:
        raise SetupError("GSC_OAUTH_CLIENT_ID is not set (in .env.local or the shell).")
    params = {
        "client_id": client_id,
        "redirect_uri": args.redirect,
        "response_type": "code",
        "scope": SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "include_granted_scopes": "true",
        "state": "gsc",
    }
    print("Open this URL in a browser signed in as the Mikhail Speaks Google account, approve access,")
    print(f"then copy the `code` query parameter from the redirect to {args.redirect} and run:")
    print("  python3 scripts/search-console.py exchange-code <code>")
    print()
    print("https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params))


def cmd_exchange_code(args: argparse.Namespace) -> None:
    client_id = os.environ.get("GSC_OAUTH_CLIENT_ID", "").strip()
    client_secret = os.environ.get("GSC_OAUTH_CLIENT_SECRET", "").strip()
    if not client_id or not client_secret:
        raise SetupError("GSC_OAUTH_CLIENT_ID and GSC_OAUTH_CLIENT_SECRET must be set.")
    tokens = _post_form(
        TOKEN_URL,
        {
            "grant_type": "authorization_code",
            "code": args.code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": args.redirect,
        },
        args.timeout,
    )
    refresh = tokens.get("refresh_token")
    if not refresh:
        raise SetupError(
            "No refresh_token returned. Re-run `auth-url` (it forces prompt=consent) "
            "and exchange the fresh code — codes are single-use and short-lived."
        )
    print("Save this in .env.local (gitignored — never commit it):", file=sys.stderr)
    print(f"GSC_OAUTH_REFRESH_TOKEN={refresh}")


# --------------------------------------------------------------------------
# CLI
# --------------------------------------------------------------------------


def build_parser() -> argparse.ArgumentParser:
    default_end = (date.today() - timedelta(days=3)).isoformat()  # GSC final data lags ~3 days
    default_start = (date.today() - timedelta(days=30)).isoformat()

    parser = argparse.ArgumentParser(
        description="Google Search Console API client for masjidly.com (read-only). See scripts/search-console.md."
    )
    parser.add_argument("--site", default=os.environ.get("GSC_SITE_URL", DEFAULT_SITE), help=f"Search Console property (default: {DEFAULT_SITE})")
    parser.add_argument("--env-file", default=str(REPO_ROOT / ".env.local"), help="env file to load credentials from (default: repo-root .env.local)")
    parser.add_argument("--no-env", action="store_true", help="do not load any env file")
    parser.add_argument("--timeout", type=int, default=30, help="HTTP timeout seconds (default: 30)")
    sub = parser.add_subparsers(dest="command", required=True)

    p_sites = sub.add_parser("sites", help="list properties visible to the credential")
    p_sites.add_argument("--out", help="write JSON to this file instead of stdout")

    p_perf = sub.add_parser("performance", help="searchAnalytics/query — clicks, impressions, CTR, position")
    p_perf.add_argument("--start", default=default_start, help=f"start date YYYY-MM-DD (default: {default_start})")
    p_perf.add_argument("--end", default=default_end, help=f"end date YYYY-MM-DD (default: {default_end}; GSC data lags ~3 days)")
    p_perf.add_argument("--dimensions", default="date", help="comma-separated dimensions (date,query,page,country,device,searchAppearance) or 'none' for property totals")
    p_perf.add_argument("--search-type", default="WEB", choices=["WEB", "IMAGE", "VIDEO", "NEWS", "DISCOVER", "GOOGLE_NEWS"], help="search type (default: WEB)")
    p_perf.add_argument("--aggregation-type", default="auto", choices=["auto", "byPage", "byProperty", "byHour"], help="aggregation (default: auto)")
    p_perf.add_argument("--row-limit", type=int, default=1000, help="rows per request, max 25000 (default: 1000)")
    p_perf.add_argument("--start-row", type=int, default=0, help="first row to return (default: 0)")
    p_perf.add_argument("--all-rows", action="store_true", help="page through all matching rows")
    p_perf.add_argument("--filter", dest="filters", action="append", metavar="DIM:OP:EXPR", help="dimension filter, repeatable, e.g. page:contains:/mosques/ (operators: contains, equals, notContains, notEquals, includingRegex, excludingRegex)")
    p_perf.add_argument("--out", help="write JSON to this file instead of stdout")

    p_maps = sub.add_parser("sitemaps", help="list sitemaps submitted for the property")
    p_maps.add_argument("feedpath", nargs="?", help="optional single sitemap feed URL to fetch")
    p_maps.add_argument("--out", help="write JSON to this file instead of stdout")

    p_inspect = sub.add_parser("inspect-url", help="URL Inspection API — index status for one URL")
    p_inspect.add_argument("url", help="full URL to inspect, e.g. https://masjidly.com/")
    p_inspect.add_argument("--lang", default="en-US", help="languageCode (default: en-US)")
    p_inspect.add_argument("--out", help="write JSON to this file instead of stdout")

    p_auth = sub.add_parser("auth-url", help="print the OAuth consent URL (OAuth fallback auth)")
    p_auth.add_argument("--redirect", default=DEFAULT_REDIRECT_URI, help=f"loopback redirect URI (default: {DEFAULT_REDIRECT_URI})")

    p_exchange = sub.add_parser("exchange-code", help="exchange an OAuth code for a refresh token")
    p_exchange.add_argument("code", help="the `code` query parameter from the OAuth redirect")
    p_exchange.add_argument("--redirect", default=DEFAULT_REDIRECT_URI, help="must match the redirect used in auth-url")

    return parser


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    # Load env before argparse so env vars can supply argparse defaults.
    env_file = pre_scan_env_file(argv)
    if "--no-env" not in argv:
        load_env_file(env_file if env_file is not None else REPO_ROOT / ".env.local")

    parser = build_parser()
    args = parser.parse_args(argv)
    # An explicit --env-file on the command line is honoured by the pre-scan
    # above; nothing further needed here.
    _ = args.env_file

    try:
        if args.command == "auth-url":
            cmd_auth_url(args)
            return 0
        if args.command == "exchange-code":
            cmd_exchange_code(args)
            return 0

        token = get_access_token(args.timeout)
        handlers = {
            "sites": cmd_sites,
            "performance": cmd_performance,
            "sitemaps": cmd_sitemaps,
            "inspect-url": cmd_inspect_url,
        }
        handlers[args.command](args, token)
        return 0
    except (SetupError, ApiError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
