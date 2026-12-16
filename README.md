# test-deploy

A minimal app for testing [`fortionnet/kontrolka-actions/container-deploy`](https://github.com/fortionnet/kontrolka-actions/tree/main/container-deploy)
against a Kontrolka container.

- `server.js` answers on port **8080** with the running version (`sha-<commit>`) and start time; `/healthz` returns `ok`.
- Every push to `main` builds `ghcr.io/vaclove/test-deploy:sha-<commit>` (and `:latest`) and deploys that tag.
- **Actions → build and deploy → Run workflow** runs one test scenario: `deploy-tag`, `restart`, `no-wait`,
  `crash` (image exits on start, the step must fail), `bad-token`, `other-container` (both must fail with 401).

## Setup

Repository settings → Secrets and variables → Actions:

| Name | Kind | Value |
|---|---|---|
| `KONTROLKA_DEPLOY_TOKEN` | secret | the container's deploy token (`knt_dt_…`) |
| `KONTROLKA_CONTAINER_ID` | variable | the container's id |
| `KONTROLKA_URL` | variable | e.g. `https://staging.kontrolka.app` (default `https://kontrolka.app`) |
| `KONTROLKA_OTHER_CONTAINER_ID` | variable | another container's id, for the `other-container` scenario |

The deploy job is skipped while `KONTROLKA_CONTAINER_ID` is not set.
The GHCR package must be **public** (Package settings → Change visibility), or the server cannot pull it.
