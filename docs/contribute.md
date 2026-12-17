# Contributing an AISLE task

## Start on Slack

Select **Join Slack** on the [homepage](https://aisle.science/index.html#join)
or the [Contribute page](https://aisle.science/contribute.html). Send **Xu Huang**
a direct message with a brief description of your research background and a
rough idea for an experiment. The team can help you define what the agent
should try and how to evaluate the result.

## Submit a task

All tasks follow the same pull request process.

1. Once you have access to **your team's private task repository**, clone it
   and create a branch for your task. Keep the repository private to protect
   reference solutions, hidden measurements and verifier data.
2. Follow the repository's `CONTRIBUTING.md` to develop your task under
   `tasks/<name>/` and run the local checks.
3. Push your branch and open a pull request (PR). Set the **base repository**
   to **your team's private task repository** and the **base branch** to
   **`main`**. Keep task submissions out of the website and template repositories.
4. In the PR description, include the scientific objective, data sources,
   pass criterion and local check results. For live experiments, separate
   real measurements from simulator results and flag any checks that still
   require a connected lab.

The pull request is the submission. No separate website registration or upload
is required.

## For workspace maintainers

The rest of this guide covers the existing contributor and administrator
workspaces and their API. The public site directs prospective contributors to
Slack. It no longer offers a submission form, a workspace link or a choice of
lab type. The workspace features and limits below apply only to records handled
by that service.

### Service components

- The [workspace templates](../src/sitegen/pages/contribute.py),
  [browser code](../src/scripts/contribute.js) and [styles](../src/styles/contribute.css)
  implement `/contributor.html` and `/contribute-admin.html`.
- The [Cloudflare Worker](../services/contribute/worker.js) serves
  `/api/contribute` and can serve both workspaces. It enforces identity,
  ownership, review permissions and quotas. [D1 migrations](../services/contribute/migrations/)
  define the tables for profiles, sessions, tasks, discussions, review history
  and quota usage.
- Supabase Auth handles GitHub sign-in and administrator MFA. Supabase Storage
  holds workspace archives in the private `aisle-contribute-private` bucket.

### Workspace records and limits

Dry Lab records can store a PR URL and Wet Lab records can store a ZIP of up
to 25 MiB. The Worker checks the archive envelope and stores the file under a
quarantine prefix. Owners can replace or remove an archive until a reviewer
locks it or finalizes review. Removing an archive from a submitted record
requires a replacement and resubmission within the workspace. The scheduled
job clears expired sessions and OAuth attempts and removes abandoned,
replaced or removed packages.

The service limits each account to five submissions and ten upload attempts
totaling up to 100 MiB per rolling 24 hours. Replacements count toward upload
usage. Deleting a file or task does not restore quota.

In the administrator workspace, reviewers sign in
with GitHub, then verify a six-digit code from an authenticator app. The Worker
requires an approved Supabase user ID and recent MFA verification for every
admin API call. Administrators can edit submitted task details, review
submissions, download or lock ZIPs, and disable or enable contributor accounts.
Task discussions are shared with the contributor. ZIP comments stay associated
with the version they describe, including after a replacement or removal.
Account and review actions are audited.

### Local verification

Run these checks from the website repository root.

    make check
    npm ci --prefix services/contribute
    npm test --prefix services/contribute

The service test runs with local D1 and simulated Supabase Auth and Storage. It
covers OAuth callback binding and replay, account ownership, private ZIP
access, and administrator MFA.

For the local API issue on port 4280, see the [backend handoff](../design/aisle/BACKEND-HANDOFF.md).
Its original reproduction steps predate the Slack invitation. To test the
workspace directly, open the local `/contributor.html` route. A static preview
alone cannot serve `/api/contribute`.

### Production setup

1. In Cloudflare, create the production D1 database aisle-contribute. The
   deployment workflow applies migrations. For the standalone workspace, use
   the HTTPS origin `https://aisle-contribute.<account-subdomain>.workers.dev`.
   For the same-domain deployment, use the existing aisle.science API route
   behind Cloudflare and use https://aisle.science as the workspace origin.
2. Create a dedicated Supabase Free project. Under Storage, create a private
   bucket named aisle-contribute-private. Set its maximum object size to
   25 MiB (26,214,400 bytes) and allow application/zip. Keep the bucket private
   and leave client access policies empty. The Worker accesses it with a
   server-only Supabase secret key.
3. In GitHub Developer Settings, create an OAuth App. Its authorization
   callback URL is `https://<project-ref>.supabase.co/auth/v1/callback`.
   Enter that app's client ID and secret in the GitHub provider settings in
   Supabase Authentication. Enable GitHub as the project's only sign-in
   provider. Disable the Email provider and manual identity linking. Enable
   authenticator app MFA and use an asymmetric JWT signing key (ES256 or
   RS256) so the Worker can validate tokens via JWKS.
4. In Supabase Authentication URL Configuration, set the Site URL to the
   workspace origin and allow the exact `<workspace-origin>/api/contribute/auth/callback`
   redirect URL. The GitHub App callback in step 3 and the workspace callback
   here are separate URLs.
5. Create the GitHub Actions environment contribute-production and restrict
   deployment to main. Add a required reviewer if the repository supports
   that rule. Store the eight deployment settings below as repository Actions Secrets. Keep ADMIN_USER_IDS as an optional environment variable.

| Repository Actions Secret | Value |
| --- | --- |
| CLOUDFLARE_ACCOUNT_ID | Project Cloudflare account ID |
| CLOUDFLARE_D1_DATABASE_ID | Production D1 database ID |
| CLOUDFLARE_WORKSPACE_ORIGIN | Standalone workers.dev origin, without a trailing slash. Leave empty for the aisle.science API route. |
| SUPABASE_URL | Project URL, `https://<project-ref>.supabase.co` |
| SUPABASE_PUBLISHABLE_KEY | Supabase sb_publishable_ key |
| CLOUDFLARE_API_TOKEN | Project-scoped token for deploying the Worker and running D1 migrations. The same-domain option also needs Workers Routes Write in the aisle.science zone. |
| SUPABASE_STORAGE_SECRET | Supabase sb_secret_ key for the dedicated project |
| SESSION_ENCRYPTION_KEY | 32 random bytes encoded as 64 lowercase hexadecimal characters. Generate once with openssl rand -hex 32. |

The optional environment variable ADMIN_USER_IDS contains comma-separated Supabase user UUIDs. An empty list keeps admin access closed during initial setup.

Run [Deploy Contribute API](../.github/workflows/contribute.yml) from `main`. On the workspace URL, verify GitHub
sign-in, profile completion and a harmless ZIP upload. Each reviewer signs in
with GitHub once. The Supabase project owner then confirms the corresponding
user in Authentication > Users and adds that user's ID to ADMIN_USER_IDS.
Redeploy, open the review workspace and complete authenticator enrollment.
Confirm that a normal account and an approved account before MFA are both
denied access to review data.

For a standalone deployment, set the repository Actions variable
`CONTRIBUTE_WORKSPACE_ORIGIN` to the verified `workers.dev` origin and run
[Build and deploy AISLE](../.github/workflows/pages.yml) from `main`. The
[site builder](../scripts/build_site.py) then generates forwarding pages for
`/contributor.html` and `/contribute-admin.html`. The public Slack invitation
stays the same.

If upgrading a live email-login deployment, sign-in sessions are reissued
with GitHub. Link previously verified users to their Supabase IDs explicitly
before granting them access to existing tasks. A matching email alone does not
link an account. Copy any existing R2 objects into the new private bucket with
their keys preserved before deploying the new storage integration.

Check the current Supabase plan limits and inactivity policy before deployment.

[GitHub OAuth app creation](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) ·
[Supabase GitHub sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-github) ·
[Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa) ·
[Supabase private buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals) ·
[Supabase pricing](https://supabase.com/pricing) ·
[Cloudflare CI deployment](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
