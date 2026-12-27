# Release notes

## v0.1.0-beta.6 {#beta-6}

[GitHub prerelease](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.6) · 2026-12-27

- **Production rollout state machine**: `AppRelease.prodStatus` adds `deploying` (dispatched, waiting for replica readiness) alongside `prodStatusReason`, `prodDeployStartedAt`, and `prodIsRollback`. Releases transition to `deployed` only when all target workload replicas are ready (or for config-only changes); `ReplicaSet` `FailedCreate`/quota blocks, container crashes, or exceeding the default `3m` wait timeout converge to `failed`. The previous `deployed` live version remains intact during `deploying` or failed rollbacks.
- **Quota pre-check & hard block (`quotaCheck`)**: Release diff previews and approval modals surface target space quota checks (exceeded dimensions, required vs. limit, remediation hints), `maxSurge` rolling peak warnings, and live-inspection fallback notices. Explicit exceedance (`allowed: false`) blocks submit/approve in the UI (keeping Cancel and Reject available) and returns `409 Conflict` from the API.
- **Approval execution & concurrency guard**: Approved production releases stay in `executing` while rolling out before settling to `approved` or `failed`. While a track has a `deploying` release, duplicate promotions, rollbacks, and manual production mutations return `409 Conflict`.
- **Aligned navigation & ownership**: Gateways and Zot live under **Clusters → Cluster Components**, shared registries and optional extensions live under **Platform Settings**, registry bindings and source builds live under **Spaces**, and approval notifications live under **Approvals**. Built-in capabilities are no longer directed to a legacy Plugin Center.
- **UI consistency & mobile responsiveness**: Fixed long track name truncation, switched to a single-mounted responsive mobile card layout at `375px`, aligned list version counts and `releaseLimit=0` summary fallbacks, and surfaced quota-blocked rollout events cleanly.

## [v0.1.0-beta.5](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.5) {#beta-5}

## [v0.1.0-beta.4](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.4) {#beta-4}

## v0.1.0-beta.3 {#beta-3}

**0.1 Beta 3** · December 22, 2026

Try this release in an isolated cluster. Select the `v0.1.0-beta.3` tag and follow the [regional and offline installation guide](./china-install.md) to verify the installer and the binary for your platform.

[GitHub release](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.3) · [CNB releases](https://cnb.cool/kubeberth/releases/-/releases) (Beta 3 sync pending) · [First deployment](./first-deployment.md)

- **Route A console overhaul & beginner UX**: Unified navigation under Workspace (Overview, Spaces, Releases, Production, Approvals) and Platform & Infra (Teams & Access, Clusters, Resources, Plugin Center, Audit Log). Developers claim isolated environments in **My Dev Spaces** with a unified card and two-step AI Access Pack (`1. Copy MCP config` → `2. Copy starter prompt`).
- **Simplified Policy & Access Settings**: Clear defaults allowing local `port-forward` self-testing, timed dev preview routes, optional small storage auto-approval, and mandatory manual review for production and high-risk changes.
- **Offline-embedded cluster components & decoupled Plugin Center**: `envoy-gateway v0.1.1` and `local-registry v0.1.0` deploy offline under **Clusters → Cluster Components** without fetching GitHub YAML at runtime. The decoupled **Plugin Center** supports custom Helm repositories and local `.tgz` uploads with a clean top-right desktop header bar.
- **Polish & localization**: Localized default team and `SKILL.md` output, `Escape` modal dismissal, controlled space overflow menus, and deduplicated empty-state metrics coverage copy.
- **End-to-end live k3s verification**: Verified Envoy Gateway bootstrap, MCP & scoped `kubectl` deploy, `port-forward` HTTP 200, four 403 guardrail blocks, blind-reference Secret Vault, red storage approval & real PVC, yellow temporary `HTTPRoute` HTTP 200, `dev → test → prod` release track with pinned SHA-256 digest, production write lock, safe config rollback keeping PVC intact, and task-scoped audit tracing. [Field test](./field-test.md#beta-3)

## v0.1.0-beta.2 {#beta-2}

**0.1 Beta 2** · December 20, 2026

Try this release in an isolated cluster. Select the `v0.1.0-beta.2` tag and follow the [regional and offline installation guide](./china-install.md) to verify the installer and the binary for your platform.

[GitHub release](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.2) · [CNB release](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0-beta.2) · [First deployment](./first-deployment.md)

- **Access grants** show their expiry status. Members can [renew access and replace their pack](./ai-workflow.md#renew-access) before expiry. After expiry, ask an administrator to [issue a new grant](./admin-handbook.md#access-grants). Successful renewal or rotation invalidates the previous pack.
- **Audit Log** now includes [MCP tool calls](./ai-workflow.md#mcp-audit). Tools that make changes record a start event first. If the outcome is missing, check the original request or build before retrying.
- **Releases** rechecks the test target, workloads and applicable Service backends at [test sign-off](./releases.md#test-checks). Redeploy to test before sign-off if the deployment record is missing.
- **Production** shows [Service backends and operator observations](./production.md#service-checks). Administrators and operators can record results after testing the application. Check again when the Service or its backends change.
- **Installer** creates missing directories under a writable parent without requesting elevated privileges. [Field test](./field-test.md#beta-2)

## v0.1.0-beta.1

**0.1 Beta** · December 19, 2026

This is the first public beta of KubeBerth. Try it in a dedicated development cluster. There is no stable release yet.

[GitHub downloads](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.1) · [CNB downloads](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0-beta.1) · [First deployment](./first-deployment.md)

### What to try

- Give an agent a scoped access pack. Inspect permissions with MCP and deploy using the authorized kubectl configuration. Request managed resources and check approval status before continuing.
- On a new instance, follow the setup steps for the development cluster, team, template and invitations. For active projects, follow the delivery path from development through testing to production and open related requests and audit records.
- Compare test sign-off and production approval on a single row per release. Check ready replicas, the latest production action and the reason for protection. Administrators and operators preview changes and record their reasons. Team leads can submit requests.
- Compare resource requests, observed usage and measurement coverage. Audit events distinguish a Service from a Deployment with the same name.

### Downloads and verification

The installer shipped with Beta 1 defaults to `v0.1.0-beta.1`. Use versioned downloads. GitHub reserves `latest` for stable releases. Assets include Linux and macOS binaries for AMD64 and ARM64, `install.sh` and `sha256sums.txt`.

Follow [regional and offline installation](./china-install.md) to verify the installer and binary. Plugins and your own application releases have independent versions.

## Scope of verification

The [Beta 1 field test](./field-test.md#beta-1) lists the environment and results for that release. Only operations routed through KubeBerth are governed. Isolate independent cluster credentials and verify the application response after a rollout.

## Upgrades and recovery

Data formats and configuration may change during the beta. Test backup and recovery in isolation. Space snapshots cover selected Kubernetes configuration. Back up application databases and volumes separately. See [compatibility](./compatibility.md) and [production operations](./production.md).
