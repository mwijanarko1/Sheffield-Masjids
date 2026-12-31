# Cloud-only mosque seeding

The autonomous workflow uses a short-lived GitHub Actions OIDC credential, not
the shared Convex admin or deployment key. The app's already installed,
single-repository Actions-write identity may dispatch it without per-run
human approval. No new reusable secret is stored or copied to a machine.

## Trust and scope

- The Convex custom JWT provider validates GitHub's signature, issuer, expiry
  and unique audience. The only consumer checks immutable repository/owner
  IDs, the exact dedicated bot's login and ID, workflow/event, main branch and
  commit SHA. It also checks the active run's original and triggering actor.
- The server checks the canonical main commit and successful exact-SHA CI/CD
  before writes, and fetches registry and month JSON directly from the
  immutable public repository commit. No caller-supplied timetable payload,
  arbitrary URL, API function name or path is accepted.
- A single internal transaction checks existing identities/coverage and can
  only upsert visible mosque registry records and exact-year monthly rows.
  A city timetable can be updated only for a visible city whose identity and
  metadata match the registry. A new city may be inserted only from the exact
  deployed main registry, with canonical citySlug-mosques ID, published source,
  no existing slug/ID/city collision or orphan timetable, and a complete
  dated adhan-only month. Existing city metadata is immutable. No city
  iqamah-change alerts are made. Mosque notifications and idempotency are
  unchanged. The workflow cannot
  delete records, seed entire DB, access admin, articles, feedback, devices,
  Ramadan or DST mutations, or write to dev.
- Existing admin-key routes remain unchanged. The old protected workflow is
  disabled for production unless separately configured; keep its environment
  without the broad admin secret. It is superseded by the OIDC route.
- Revoke autonomous seeding by removing the GitHub App installation, or
  removing its trusted identity from the Convex policy and deploying. Do not
  grant the App contents or administration permissions. An owner who can
  already deploy code to main has authority over production; this does not
  grant that authority to the dispatch identity.

## Each import

Merge the verified mosque data PR and wait for successful main CI/CD. Dispatch
**Autonomous mosque seed** from main as the installed dedicated GitHub App.
Inputs: 1–10 slugs, exact source year (2026–2028), optional comma-separated
month names. City targets require explicit months, year-folder files, all
days, and adhan only (no iqamah or Jumu'ah). Blank months are for individual
mosque targets only. Use mode identity-test to confirm the authenticated
identity and exact published source without writes, or production for targeted
seeding.

Run exact-year preflight and repository seed guard before any write. The
server repeats checks against current main and existing coverage. Client
verifies every stored month against the committed file and checks all
registry fields, with exactYear:true. Afterwards check public dated API/page.

No calculated or invented prayer times, fallback-year data, source anomalies,
missing-month deletion, Ramadan, dev or full seed. Standard GitHub public
ubuntu-latest runners only, no paid usage.

## Durable dispatch relay

The existing single-repository GitHub App may be used from an environment
named autonomous-seed-dispatch, limited to the main branch. Configure the
CLARA_SEED_APP_ID environment variable and CLARA_SEED_APP_PRIVATE_KEY
environment secret in repository settings. Do not commit or comment any key.
The relay workflow accepts only new comments on issue #489 from the verified
repository owner (immutable account ID), with the exact command format:

    masjidly-seed <current deployed main SHA> <year> <comma-separated months> <comma-separated slugs, max 10> production

The final word may instead be identity-test (no writes). The relay validates
the exact repository, caller, current deployed main SHA, source files, and
absence of an outstanding seed run; mints a short-lived installation token
restricted to this repository and Actions write; dispatches only the original
seed-autonomous.yml with expected_sha pinned to the approved commit (an
intervening push causes the original entry point to reject); revokes that token; and never echoes comment text or
secrets. The original workflow still verifies exact bot identity and all
source, coverage and production checks. Wait for each seed run to succeed
before submitting another comment. Restrict the secret environment to main,
and revoke the App key or disable the relay workflow to stop dispatches.
