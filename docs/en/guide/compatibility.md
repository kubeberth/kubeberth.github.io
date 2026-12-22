# Compatibility and deployment checks

**v0.1.0-beta.3** is a test release. Start with a dedicated development cluster. Download the CLI for the same version and verify the checksums before setup.

## Tested environments {#integration-evidence}

[Beta 3 field test](./field-test.md#beta-3) · On December 20, 2026, we exercised the **v0.1.0-beta.3** candidate on macOS ARM64 with SQLite and an isolated single-node k3s cluster. Checks covered deployment, upgrade from Beta 1, backup restoration, service verification and configuration recovery.

The [field test](./field-test.md#beta-1) on December 19, 2026 used **v0.1.0-beta.1** and covered a clean Linux AMD64 installation on Ubuntu 24.04 with SQLite and single-node k3s. It exercised access packs, MCP context, a storage request, HTTP checks, test sign-off, production approval and human-operated scaling and restart. These results apply only to the version and environment used in that run.

The release includes Linux and macOS binaries for AMD64 and ARM64. Build and checksum verification do not establish runtime coverage on every platform. External database deployments, high availability, migration and recovery of application data require separate tests.

## Deployment constraints

- **Clusters and storage:** bootstrap targets Linux, systemd and k3s. macOS connects to an existing cluster. Check Kubernetes RBAC, StorageClass and image architecture. The source's client-go dependency is not a Kubernetes support matrix.
- **Gateways:** bootstrap uses Gateway API v1.2.1 experimental CRDs and Envoy Gateway v1.2.6. Existing CRDs are reused; missing required served versions stop initialization and are listed for review. Check controller compatibility before adding them. Downloaded manifests do not establish image availability or working routes.
- **Networking:** egress restrictions depend on CNI NetworkPolicy enforcement. Allow rules from other policies are additive. Policy submission alone does not prove isolation.
- **Databases and multiple processes:** SQLite is the default; `--db-driver` selects PostgreSQL or MySQL. SQLite file locks require the same local database file, not independent replicas or a network filesystem. External-database session locks do not provide an atomic transaction with Kubernetes.
- **Plugins:** plugin v0.1.0 is versioned separately. The `local-registry` package specifies a Zot v2.1.2 linux-amd64 image; check ARM64 nodes separately. Kaniko, gateways, registries and notifications each need suitable images, storage or network access. See [Plugins](./plugins.md).
- **Clients:** prefer matching CLI and server versions. Check MCP tool discovery, the authorized member, space permissions and request polling with your client. Browser versions and cross-version CLI behavior have no tested matrix. The site presents recorded demonstrations separately from interactive browser examples.

## HTTPS and existing clusters {#in-development}

New HTTPS kubeconfigs verify system trust by default; native self-signed deployments can embed the public certificate. Use `--access-pack-ca /path/public-ca.pem` for an external CA or `--access-pack-ca system` for a trusted reverse proxy. The certificate SAN must cover the hostname in `--public-url`.

CLI login accepts `--ca-file /path/public-ca.pem`. Configure MCP / OpenAPI client trust separately. Changing the public URL neither regenerates an existing certificate SAN nor rewrites access packs. Configure a matching certificate and reissue the packs. See [AI onboarding](./ai-workflow.md).

For an existing cluster, start with `serve`, check it with `doctor`, then decide whether to install a gateway. Cluster bootstrap is not required.

## Upgrades and recovery

Back up the platform database and its matching encryption material before upgrading. Start the target version against an isolated restored copy and check login, space grants, approvals, routes, releases and audit before switching the live instance. Automatic SQLite pre-migration backups cover specific paths only and do not replace manual backups. Use native PostgreSQL / MySQL backup tools for those databases.

To roll back, stop writes, preserve the failed state, restore the pre-upgrade database and matching encryption material, then start its corresponding binary. Do not open an upgraded database directly with an older binary. Back up and restore application databases, PVC data and images separately; platform metadata backups exclude them.

[Upgrade steps](./changelog.md#upgrades-and-recovery) · [Application rollback scope](./releases.md#what-rollback-restores) · [Quickstart](./quickstart.md)


<span id="platforms-and-dependencies"></span>
<span id="independent-plugin-versions"></span>
<span id="cli-mcp-and-browser-clients"></span>
<span id="upgrade-risk-and-recovery"></span>
<span id="scenario-verification"></span>
<span id="round-3-resource-validation-boundary"></span>
