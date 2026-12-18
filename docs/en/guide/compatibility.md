# Compatibility and upgrades

This page lists tested combinations and deployment constraints as of **2026-12-19**. The current stable release is [v1.2.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.2.0). Assets cover Linux / macOS × AMD64 / ARM64; an available binary does not establish runtime testing for every combination.

## Upgrading to v1.2.0

1. Back up the database and matching encryption material. Check which spaces are release targets, explicitly marked for production or on production clusters. Any of these conditions protects the space. Check existing grants, automatic sleep schedules and external deployment ownership.
2. Reject and resubmit pending production release requests from older versions. Older records lack the required revision check. The production console requires a fresh preview and a reason for operations. Clients using the old rollback request without a body must be updated.
3. Use the same version of client and server. Check the original team's access and an unrelated team's denial. Confirm running versions, readiness, business responses and recoverable snapshots. A zero-object snapshot cannot restore a version.
4. For rollback, retain the failed deployment for diagnosis and restore the backed-up metadata with the matching earlier binary. Data volumes require independent backups.

## v1.1.1

v1.1.1 updates console/CLI branding, guidance and localized sign-in feedback. GitHub and CNB provide the release assets. The table below records installation and initialization checks separately from cluster and database tests. Earlier results, including the v1.1.0 recording, retain their tested versions.

## Tested environments {#integration-evidence}

| Version and environment | Verified behavior | Limits |
| --- | --- | --- |
| v1.2.0 release candidate, Linux AMD64, single-node k3s v1.37.4+k3s1, SQLite, local-path | Separate team scopes, read-only access, MCP storage approval and status polling, dev deployment, test acceptance, production approval, HTTP checks, rolling restart, scale 1→2→1, second deployment and configuration restore. Application labels returned to the first revision and the PVC identity was preserved. | Isolated namespaces on one cluster. No assertion of multi-node HA, external gateway reachability, application data recovery or every CLI/agent combination. |
| v1.1.1, macOS ARM64, CNB source, non-privileged installation | Six public release assets verified; the final guide command installed v1.1.1 without GitHub requests | This installation path only; not all OS/architecture combinations or upgrades |
| Original v1.1.1 binary, local empty database, default startup | First visit creates the first platform administrator; editable prefilled username, no built-in shared password, direct console entry after creation | Only this local empty-database initialization flow; not upgrade, external-database, cluster or recovery validation |
| v1.0.2, Ubuntu 24.04 AMD64, single-node k3s v1.37.4+k3s1, local-path | Dev storage approval, PVC mounts and Service HTTP; Test → QA → Prod promotion within one cluster and frozen-write rejection | See the [original field tutorial](./field-test.md). Other distributions and multi-node topologies were not covered |
| v1.0.2, same single-host environment | Loopback self-signed TLS, reading restored backups and systemd restarts | No external-domain certificate, HA or general cross-version upgrade validation |
| v1.0.2 assets, packaged on macOS and transferred into Linux AMD64 `unshare --net` | Offline binary installation with matching SHA-256 | Binary packaging/install only, not offline k3s, images or application delivery |
| v1.1.0-rc.1, separate TLS service and database, single-host k3s / Linux AMD64 | Unlisted Secret / ServiceAccount and missing explicit automount false returned 403; a compliant workload succeeded. Frozen writes returned 403 and revoked access 401. Header and native kubectl task paths were queryable | Controlled proxy and tested paths only, not every workload variant or client |
| v1.1.0-rc.1, same k3s environment | A temporary application could connect, was blocked after enabling egress restrictions, and recovered after disabling them. Other spaces' NetworkPolicy objects were unchanged | Not every CNI, protocol, established connection or destination |
| v1.1.0-rc.1, same k3s environment | Complete 2/2 Pod samples matched Metrics API. Adding a pending Pod changed coverage to 2/3 and actual CPU/memory to `null`; removing it restored coverage. Requested PVC capacity was 2Gi; attribution used the space owner | One observation window, not long-term trends or application data volume |
| Pre-v1.1.0 request/approval regression, isolated PostgreSQL and MySQL 8.4 databases | Two Store instances sharing a test database passed concurrent requests, decisions and production submissions three times per backend | Not full-platform external-database operation, task-audit persistence, backup/recovery, upgrades or HA. The PostgreSQL version was not recorded for this run |

Historical RC tests retain their original version; they are not new upgrade tests for the v1.1.0 stable release. An existing task timeline remained queryable after one RC instance update. That observation does not establish a cross-version upgrade support matrix.

## Deployment constraints

- **Clusters and storage:** bootstrap targets Linux, systemd and k3s. macOS connects to an existing cluster. Check Kubernetes RBAC, StorageClass and image architecture. The source's client-go dependency is not a Kubernetes support matrix.
- **Gateways:** bootstrap uses Gateway API v1.2.1 experimental CRDs and Envoy Gateway v1.2.6. Existing CRDs are reused; missing required served versions stop initialization and are listed for review. Check controller compatibility before adding them. Downloaded manifests do not establish image availability or working routes.
- **Networking:** egress restrictions depend on CNI NetworkPolicy enforcement. Allow rules from other policies are additive. Policy submission alone does not prove isolation.
- **Databases and multiple processes:** SQLite is the default; `--db-driver` selects PostgreSQL or MySQL. SQLite file locks require the same local database file, not independent replicas or a network filesystem. External-database session locks do not provide an atomic transaction with Kubernetes.
- **Plugins:** plugin v0.1.0 is versioned separately. The `local-registry` package specifies a Zot v2.1.2 linux-amd64 image; check ARM64 nodes separately. Kaniko, gateways, registries and notifications each need suitable images, storage or network access. See [Plugins](./plugins.md).
- **Clients:** prefer matching CLI and server versions. Check MCP tool discovery, space permissions and request polling with your client. Browser versions and cross-version CLI behavior have no tested matrix. The website walkthrough is a simulation.

## HTTPS and existing clusters {#in-development}

New v1.1.0 HTTPS kubeconfigs verify system trust by default; native self-signed deployments can embed the public certificate. Use `--access-pack-ca /path/public-ca.pem` for an external CA or `--access-pack-ca system` for a trusted reverse proxy. The certificate SAN must cover the hostname in `--public-url`.

CLI login accepts `--ca-file /path/public-ca.pem`. Configure MCP / OpenAPI client trust separately. Changing the public URL neither regenerates an existing certificate SAN nor rewrites access packs. Configure a matching certificate and reissue the packs. See [AI onboarding](./ai-workflow.md).

For an existing cluster, start with `serve`, check it with `doctor`, then decide whether to install a gateway. Cluster bootstrap is not required.

## Upgrades and recovery

Back up the platform database and its matching encryption material before upgrading. Start the target version against an isolated restored copy and check login, space grants, approvals, routes, releases and audit before switching the live instance. Automatic SQLite pre-migration backups cover specific paths only and do not replace manual backups. Use native PostgreSQL / MySQL backup tools for those databases.

To roll back, stop writes, preserve the failed state, restore the pre-upgrade database and matching encryption material, then start its corresponding binary. Do not open an upgraded database directly with an older binary. Back up and restore application databases, PVC data and images separately; platform metadata backups exclude them.

[Upgrade steps](./changelog.md#upgrades-and-recovery) · [Application rollback scope](./releases.md#what-rollback-restores) · [Quickstart](./quickstart.md)

<!-- Preserve existing section links. -->
<span id="platforms-and-dependencies"></span>
<span id="independent-plugin-versions"></span>
<span id="cli-mcp-and-browser-clients"></span>
<span id="upgrade-risk-and-recovery"></span>
<span id="scenario-verification"></span>
<span id="v1-1-0-acceptance-boundaries-stable-release"></span>
<span id="round-3-resource-validation-boundary"></span>
