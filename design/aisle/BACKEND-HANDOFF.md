# Contributor workspace on port 4280

**Open · Backend Engineering · 2026-12-15**

Keep contributors on the local workspace when they choose [Dry Lab](http://127.0.0.1:4280/contributor.html?kind=dry) or [Wet Lab](http://127.0.0.1:4280/contributor.html?kind=wet). Connect the local site to the contribution service and document how to start the complete development environment.

The [hosted Dry Lab workspace](https://aisle-contribute.aisle-counter.workers.dev/contributor.html?kind=dry) is the reference for the sign-in flow. The local preview should stay local. The [network design handoff](NETWORK-HANDOFF.md) is closed.

## Reproduce

From the repository root, run the following if the preview is not already running.

```sh
unset CONTRIBUTE_WORKSPACE_ORIGIN
make check
python3 -m http.server 4280 --bind 127.0.0.1 --directory dist
```

1. Open [Contribute](http://127.0.0.1:4280/contribute.html) and select **Start a Dry Lab task**.
2. Confirm the address stays on port 4280 with `?kind=dry`. Inspect the request to `GET /api/contribute/me`.
3. Repeat with Wet Lab and `?kind=wet`.

The static server returns HTML with HTTP 404 for the session request. The workspace shows the selected track, a local preview message, and a disabled GitHub button. The static server serves files only. This observation does not establish a defect in the hosted Worker. The authenticated flow still needs end-to-end verification.

## Backend work

- Provide a local development route for `/api/contribute/*` on the same origin as the site. One option is a local server that serves `dist/` and forwards API calls to the development Worker. Keep the existing static preview available.
- Verify the development origin, OAuth callback, session cookies and storage bindings together. Use test accounts and development data. Keep credentials out of browser assets.
- Preserve the build option for deployments that explicitly set `CONTRIBUTE_WORKSPACE_ORIGIN`. That setting controls hosted workspace links. It does not provide a local API.

## Acceptance checks

| Scenario | Expected result |
| --- | --- |
| Signed out | `GET /api/contribute/me` returns JSON with 401. `GET /api/contribute/config` reports GitHub readiness. The button enables when configured. |
| Sign-in | `POST /api/contribute/auth/start` receives the selected kind. After the callback the browser returns to the local workspace with the same track and a valid session. |
| Profile | A first-time user completes their profile. A returning user with a complete profile sees their tasks and the correct creation form for a track-specific link. |
| Dry Lab | Create a test draft, attach a valid GitHub PR URL, submit, then reload and verify its status. |
| Wet Lab | Create a test draft, attach a test ZIP, submit, then reload and verify its status. |
| No track or invalid track | The general workspace opens without automatically expanding a track-specific form. |
| Static-only preview | Both links stay local. The unavailable API is explained without implying a successful login. |

## Source and verification

- [Build and link routing](../../scripts/build_site.py), [workspace HTML](../../src/sitegen/pages/contribute.py), [browser session and form logic](../../src/scripts/contribute.js)
- [Worker routes](../../services/contribute/worker.js), [Worker configuration](../../services/contribute/wrangler.jsonc), [service tests](../../services/contribute/test.mjs), [setup guide](../../docs/contribute.md)

At handoff, `make check` passed. Browser checks confirmed both local URLs and the 404 fallback. Simulated responses verified the signed-out button state and the preselected forms for complete profiles. Real OAuth, uploads, submission and persistence remain unverified. Run the service tests described in the setup guide and record the end-to-end results before closing.
