# Compatibility and upgrades

**Checked: 2026-12-18.** “Release assets” means files exist, “source dependencies” means build declarations, and “unverified” means there is no cited environment test. These are different kinds of evidence. Start with the [platform changelog](./changelog.md).

## Platforms and dependencies

| Component | Confirmed scope | Before installation |
| --- | --- | --- |
| Control-plane binaries | v1.0.1 / v1.0.2 and candidate v1.1.0-rc.1 publish Linux and macOS × AMD64 and ARM64; no Windows assets listed | Match OS/CPU and verify SHA-256. Linux AMD64 has a [dev-space field test](./field-test.md); other runtime targets remain pending. |
| Cluster bootstrap | init-cluster targets Linux, systemd and k3s | Use an existing cluster on macOS. Check k3s host requirements; the installer does not prove all distributions work. |
| Kubernetes | v1.0.2 depends on k8s.io/api and client-go v0.32.2 | This is not a cluster support matrix. Test your Kubernetes version, RBAC, storage classes and CRDs. |
| Gateway API / Envoy Gateway | Plugin 0.1.0 references Gateway API v1.2.1 experimental CRDs and Envoy Gateway v1.2.6 | Inspect existing CRDs, controllers and the default Gateway. Test HTTP/TCP routing before changing an existing installation. |
| Databases | SQLite by default; PostgreSQL/MySQL supported in source | Bounded isolated-database concurrency results are listed below; a full-platform external database version matrix is not established. Check connectivity, migration, backup and recovery. SQLite recovery needs matching encryption material. |
| Source build | go.mod requires Go 1.26.0; current development CI reads go.mod through go-version-file and uses Node 22; Helm library v3.17.1 | Inspect the actual toolchain and build logs. Workflow configuration is not proof of a passing build. Prebuilt binaries do not require local Go/Node. |

## Independent plugin versions

Plugin release v0.1.0 includes five 0.1.0 packages and index.json. Platform 1.0.2 does not imply plugin version 1.0.2. Declarations use `kubeberth.io/v1alpha1`; there is no tested matrix establishing compatibility with every platform release.

| Plugin | Dependencies and limits |
| --- | --- |
| envoy-gateway | CRDs, controller manifests and images must be reachable. The package does not contain all offline dependencies. |
| local-registry | Zot v2.1.2; its declared image is linux-amd64. An ARM64 platform binary does not establish ARM64 plugin support. Requires a storage class and PVC. |
| kaniko-builder | Kaniko v1.23.2; needs Git, base images, a destination registry and correct permissions. Verify the target architecture separately. |
| im-notifier | Requires a reachable notification channel. Offline import alone does not configure notifications. |
| helm-delivery | Enables a built-in capability. Charts exclude images, PVC data and external Secret values. Verify in the destination environment. |

Use [plugin installation and verification](./plugins.md) to check checksums, image lists, architecture and existing components. Mirror availability must be checked at installation time.

## CLI, MCP and browser clients

Prefer matching CLI and server releases. Cross-version behavior has no tested matrix yet. With MCP clients such as Cursor or Claude Code, and with OpenAPI integrations, verify tool discovery, space permissions, request polling and errors. Tool counts do not establish complete client compatibility. v1.1.0-rc.1 CLI/MCP/OpenAPI behavior is described by its release notes.

The console browser version matrix is unverified. The website walkthrough demonstrates local interactions only; it does not establish console, MCP client or cluster compatibility.

## Upgrade risk and recovery

Rehearse on a restored copy. Do not open upgraded data with an older binary directly. Automatic SQLite backups cover specific migration paths, not external databases or a full recovery drill. Prepare separate retention and backup plans for platform data, matching encryption material, application data and images.

Recovery order: stop platform writes and preserve the current state → restore the matching database and encryption material → start the matching binary → verify login, authorization, approvals and audit → separately restore and test business databases/PVC data. Recovery duration and data-loss windows have not been measured; no RTO/RPO is promised.

[Platform upgrade steps](./changelog.md#upgrade-and-recover) · [Application rollback limits](./releases.md#what-rollback-restores) · [Quickstart](./quickstart.md)

## Scenario verification

| Scope | Status |
| --- | --- |
| Website delivery walkthrough | Browser simulation; no cluster connection |
| v1.0.2 / Ubuntu 24.04 AMD64 / single-node k3s v1.37.4+k3s1 / local-path | [Dev storage approvals, mounting and Service HTTP tested](./field-test.md) |
| Same-cluster Test → QA → Prod namespace promotion; frozen writes rejected | [Tested](./field-test.md) |
| Single-host loopback self-signed TLS, restored data reads, systemd restart | [Tested](./field-test.md); public-domain certificates, HA and cross-version upgrades pending |

## Release candidate: certificates and approval history {#in-development}

These improvements are available in the v1.1.0-rc.1 release candidate, not stable v1.0.2. Confirm your installed version and its `--help` before use:

- New HTTPS kubeconfigs use system certificate verification by default. `--tls-self-signed` can embed the native public certificate; `--public-url` must match its SAN.
- `--access-pack-ca /path/public-ca.pem` selects an external public CA. With a trusted reverse proxy and native self-signed TLS, `--access-pack-ca system` avoids automatic native certificate embedding. Accept public PEM only, never private key files.
- Embedded CA trust applies to kubectl only. Configure MCP/OpenAPI client trust separately. Existing access packs need reissuing. HTTP compatibility remains, but can transmit access credentials and URLs in plaintext; prefer HTTPS.
- Approval history adds requester, space, request time, reviewer, review time, approve/reject and existing resource results. Related audit shows the latest 200 events for the same SpaceID in ascending order, without a request correlation ID. Do not infer that an approval caused an event.

The v1.1.0-rc.1 CLI `login --ca-file /path/to/public-ca.pem` trusts a public CA for that login only and still verifies SAN. Obtain the CA through a trusted independent channel. Changing `--public-url` does not regenerate an existing native certificate; configure a matching certificate and reissue access packs.

Use HTTP compatibility only for local loopback evaluation. Access URL paths can contain authorization material. Do not print, screenshot, share, log or paste complete access URLs into chat. Use HTTPS for teams and remote access.

[Field tutorial: storage approval to an HTTP response](./field-test.md)

The v1.1.0-rc.1 bootstrap reuses complete existing Gateway API CRDs. Missing required served versions stop initialization with a list for administrator review instead of overwriting CRDs. Bundled CRDs are filtered when installing the Envoy controller. This does not establish controller compatibility. With an existing cluster, start with `serve`, `doctor` and import; optional Gateway setup can follow separately.

## v1.1.0-rc.1 acceptance boundaries (release candidate)

Use the [control scope checklist](./control-scope.md) for Secret references, ServiceAccounts, egress, task correlation, resource usage, idle investigation and races. Confirm CNI enforcement independently of policy submission; do not treat absent metrics as idle. Existing CRDs and controllers require a separate compatibility review. Candidate source and assets are published; the bounded tests do not establish a full cluster/database support matrix.

## Bounded integration evidence {#integration-evidence}

Reported by the integration coordinator on 2026-12-18:

- **Released v1.0.2 binary + current packaging script**: official assets were packaged on macOS with `scripts/package-offline.sh`, transferred, and installed on Linux amd64 under `unshare --net`; binary SHA values matched. This does not test the macOS binary runtime, an RC asset, cluster bootstrap or offline images.
- **Development request/approval persistence**: two Store instances on isolated PostgreSQL and MySQL 8.4 databases passed concurrency regressions three consecutive times per backend. PostgreSQL's exact version was not supplied. This does not establish full-platform external-database production readiness, task-audit integration, backup/recovery, upgrades or HA.
- **Original field evidence**: the [v1.0.2 tutorial](./field-test.md) retains its original environment and version boundary. The [bounded RC retest](./control-scope.md#rc-cluster-check) is recorded separately; the [Round-3 resource check](./control-scope.md#resource-round3) is also recorded; v1.1.0-rc.1 is a published candidate and v1.0.2 remains stable.

See the [scope checklist](./control-scope.md#integration-evidence). Stable `latest` does not select an RC; choosing a new installer does not patch an old installed binary.

## Round-3 resource validation boundary

An independent v1.1.0-rc.1 service on real k3s / Linux AMD64 matched the direct Metrics API for a complete 2/2 Pod sample. Adding a scheduling-pending Pod produced 2/3 coverage and unknown (`null`) actual CPU/memory; removal restored coverage. PVC checks concerned 2Gi of requested capacity and space-owner attribution, not application data volume. An old task timeline remained queryable after this RC instance upgrade. See the [exact observations and limits](./control-scope.md#resource-round3). These checks do not extend the supported OS/cluster/database matrix; candidate publication was verified separately.
