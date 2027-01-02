# Timetable endpoint E2E tests

The suite covers the public MCP (`/mcp`) and public prayer-times API (`/api/prayer-times`), including rate limiting and recovery from a Convex outage.

With the repository dependencies installed, run this from the repository root on macOS or Ubuntu:

```sh
bun --no-env-file run test:e2e
```

`node e2e/http.test.mjs` runs the same suite directly. Keep `--no-env-file` when invoking Bun so that Bun skips the repository's environment files before the runner starts.

The runner copies the needed application and Convex files to temporary directories. It starts an anonymous Convex instance and a Next development server on free ports, then seeds synthetic timetable rows through local Convex mutations. It seeds Crewe's published January sheet to catch a return of copied adhan values and uses Manchester Central Mosque's published January sheet to verify the fallback during a Convex outage. The MCP client negotiates Streamable HTTP and calls tools over localhost. Local Convex may download its backend and dashboard binaries on startup. The suite needs no Convex account or secrets and stops its process groups and removes the temporary directories on exit.
