# Cloud-only mosque seeding

This workflow is intentionally disabled for production until the repository owner
completes the following setup. The Mac is not needed for future imports.
It uses the existing production admin mutation (not a new scoped Convex secret),
so repository and environment security are essential.

## One-time setup, in order

1. Review and merge the workflow PR; do not add production credentials yet.
   Set up the default-branch ruleset: require pull requests, at least one
   independent approval, passing CI/CD checks, no force pushes/deletions and
   no bypass for the automation identity. Ensure the owner still has a
   workable review/merge arrangement. Main is also the production deploy branch.
2. Create a distinct repository-scoped GitHub App installation identity for
   dispatch with Actions write (and metadata read). Actions write is
   repository-wide; do not give organisation-wide access or administration
   rights. Store its authentication in an approved secure credential facility,
   never an email, chat or public repository. Do not use the owner's token for
   dispatch, since an owner-triggered run cannot be approved by its initiator.
3. In Settings > Environments create **seed-approval-test**, restricted to
   the protected main branch, with mwijanarko1 as required reviewer, prevent
   self-review enabled and administrator bypass disabled. Add environment
   variable SEED_DISPATCH_ACTOR equal to the verified GitHub App actor login.
   No secrets. Dispatch mode approval-test as this separate identity, using
   high-barnet-islamic-centre, 2026, december. Confirm it waits for the owner,
   owner can approve and run succeeds; also confirm initiator cannot approve.
   Confirm run actor/triggering actor and dispatch capability from the cloud.
4. Create **seed-production** with the same branch and approval restrictions.
   Add environment variables CONVEX_PROD_URL (the project's verified production
   URL) and SEED_DISPATCH_ACTOR (the tested actor). Add the existing production
   CONVEX_PROD_ADMIN_SECRET as an environment secret via the owner, not as a
   repository-wide secret; never send it in chat or email. Do not reuse the
   deploy key. Enable environment variable SEED_PRODUCTION_ENABLED=true only
   after reviewing these protections and completing step 3. The reviewer
   must protect this secret from any workflow or script altered on main.
   For least privilege, migrate to a dedicated seed-only Convex mutation and
   credential in a separate reviewed change; the existing secret is broad.
5. First production run: explicitly select a known, already-seeded month
   (High Barnet December 2026) and confirm the preflight, per-run approval,
   verification and site/API result. A production job may partially succeed
   before a failure; inspect the last verified record before retrying.

## Each import

Merge the mosque data PR after review and wait for successful main CI/CD.
Run Protected mosque seed from main with the exact published year and up to
ten registry slugs; comma-separated month names are optional. If omitted,
only existing exact-year files are selected (no prior-year fallback). If
explicitly selected, all files must exist. Start in plan mode to preview
without any credentials. Production mode needs the tested distinct dispatch
identity and owner's per-run approval.

The preflight prints the immutable commit SHA, source paths, exact day sets
and plan digest; the production job checks the same plan, current main and
its successful deployment before mutation. It validates all selected data,
rejects coverage loss of existing exact-year rows, and writes only the registry
entries and selected monthly records. It never runs whole-database seed,
deletions, Ramadan or DST mutations. It warns about newer overrides rather
than deleting them. Exact-year reads compare all values including Jumu'ah and
iqamah, and registry fields are checked again. Existing notification behaviour
of the seed mutation is retained. After success, separately check the public
dated API/page, because exact Convex rows alone do not prove public cache
freshness or the official source's correctness.

The workflow does not auto-correct missing dates, source anomalies, stale
overrides or Ramadan schedules. Handle those with separate reviewed changes.
Production enablement is not complete merely because this PR is merged.
