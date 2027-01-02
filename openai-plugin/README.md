# Masjidly for ChatGPT and Codex

Remote MCP for published mosque prayer times.

## Endpoint

- Production: `https://masjidly.com/mcp`
- Alias: `https://masjidly.com/api/mcp`
- Auth: none
- Tools: `search_mosques`, `get_prayer_times`
- Shared quota per IP: 20 HTTP requests per rolling minute and 100 per rolling hour. Wait for `Retry-After` after a `429` or `503`.

## Package

The package ID stays `sheffield-masjids` for compatibility; the listing name is Masjidly. The package includes the Masjidly app icon and review cases. Before submission, record a demo of the connected plugin, supply the reviewer-accessible recording URL, and run the cases in ChatGPT. Zip the contents of `openai-plugin/` and upload the ZIP from [platform.openai.com/plugins](https://platform.openai.com/plugins).

## Domain verification

1. Copy the challenge token from the OpenAI Plugins portal.
2. Set `OPENAI_APPS_CHALLENGE_TOKEN` on the production host.
3. Confirm `GET https://masjidly.com/.well-known/openai-apps-challenge` returns the exact token as `text/plain`.

## Local checks

```bash
bun --no-env-file run test:e2e
bun run dev
# Then connect MCP Inspector to http://localhost:3000/mcp (Streamable HTTP)
```
