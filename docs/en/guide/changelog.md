# Platform changelog

**Updated: 2026-12-18.** Platform versions here are separate from [application releases](./releases.md).

## Choose a version

| Version | Confirmed status | Changes and selection guidance |
| --- | --- | --- |
| [v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2) | Published 2026-12-17; not a prerelease | Fixes proxy log masking, diagnostics, TCP URLs, space wake-up, gateway ports and release digest/PVC/temporary-route handling; expands MCP write tools. Current stable release; review the known limits below before installing. |
| [v1.0.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.1) | Published 2026-12-17; not a prerelease | Adds container escape defenses, a database schema guard, pre-migration SQLite backup and the backup command. Evaluate upgrading if affected by issues addressed in v1.0.2. |
| v1.0.0 | Historical Git tag; no release assets listed | Tagged commit includes OAuth2/OIDC, plugin uninstall, Helm delivery and audit CSV. This does not establish downloadable assets. |
| v0.4.0 / v0.3.0 / v0.2.0 | Historical Git tags; no release assets listed | Historical development milestones. Test larger upgrades on a restored copy first. |
| [v1.1.0-rc.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0-rc.1) | Published 2026-12-18 as a prerelease; v1.0.2 remains stable | Access security, workload reference/egress controls, explicit task audit and resource governance. Review the [bounded acceptance evidence](./control-scope.md) and [compatibility](./compatibility.md#in-development). This is not a full-platform production guarantee. |

Both stable releases contain Linux/macOS AMD64/ARM64 binaries, `install.sh` and `sha256sums.txt`. Select an explicit version and architecture, and verify checksums. A moving latest installer does not pin your version.

## v1.1.0-rc.1 release candidate (2026-12-18)

- Existing development changes cover access-pack CA verification, readonly request checks, safer onboarding output, approval history and Gateway bootstrap checks. Confirm release behavior from final tests and assets.
- Workload Secret/ServiceAccount/network controls, explicit task correlation, resource usage, idle investigation and concurrent acceptance are tracked in the [verification checklist](./control-scope.md). Their presence here does not claim completion.
- The [field tutorial](./field-test.md) retains its original test environment and version boundary; it is not an rc.1 validation report. Installation on China networks has a [separate guide](./china-install.md).

## Known limits of the published release

Confirmed v1.0.2 limits affect readonly OpenAPI request checks, HTTPS kubeconfig certificate verification and authorization material in skill text. Fixes are available in the v1.1.0-rc.1 candidate; stable v1.0.2 is unchanged. Development checks do not establish released-asset behavior. [Read the risks and tested version boundaries](./field-test.md#release-boundaries).

## Integration results and boundaries

The coordinator reported official v1.0.2 offline packaging on macOS followed by a SHA-matched Linux amd64 installation inside `unshare --net`, plus isolated PostgreSQL/MySQL 8.4 dual-Store request/approval concurrency regressions passing three consecutive runs per backend. These results have separate version and environment boundaries; they do not establish full-platform external-database readiness or acceptance outside the bounded RC cluster retest below. Read the [evidence and limits](./compatibility.md#integration-evidence).

The current installer defaults to stable `latest`. Select the published RC explicitly. Existing v1.0.2 HTTP access files and old skill files remain sensitive; candidate placeholder-based skill text does not rewrite old access packs. See [safe AI onboarding](./ai-workflow.md#skill-safety).

## RC cluster and resource acceptance boundaries

A separate TLS instance and database on one Linux amd64 host passed a k3s egress allow → restrict → restore check, workload Secret/ServiceAccount/explicit-automount negative checks (403) plus a compliant deployment, task-header and native-kubectl-path queries, separate rejection/reuse records, frozen-write rejection (403) and revoked access (401). Other spaces' NetworkPolicy objects were unchanged and the existing service was unaffected. See the [bounded RC evidence](./control-scope.md#rc-cluster-check).

The latest resource fields are aligned with current source and the bounded [Round-3 resource check](./control-scope.md#resource-round3). Resource governance covers team/space/owner views, actual CPU/memory samples separately from requests/limits, PVC requested capacity and idle investigation. Candidate publication was verified separately; it does not expand these test boundaries.

## Upgrade and recover

1. Record the running version, database driver and path, startup options, plugins and cluster dependencies. Read [compatibility and upgrades](./compatibility.md).
2. Back up manually and test recovery. For SQLite, inspect `kubeberth backup --help` and keep the archive with its matching encryption material offline. Use native backup procedures for PostgreSQL/MySQL. Keep sensitive archives and configuration out of documentation and chat.
3. Run the target version against an isolated restored copy. Check login, authorization, approvals, routes, releases and audit. Confirm plugin and image architectures before scheduling maintenance.
4. Verify the version, storage access and critical business operations after upgrading. To revert, stop the service, preserve failure evidence, restore the pre-upgrade database and matching encryption material, and start the matching older binary. Rehearse in isolation first.

::: warning Replacing a binary does not undo database changes
The schema guard rejects newer schemas; older binaries may lack this protection. Automatic SQLite backup is attempted only before qualifying schema migrations. Failures can be logged without blocking migration, so keep a manual backup. Application snapshots exclude databases, PVC data and Secrets: see [rollback boundaries](./releases.md#what-rollback-restores).
:::

## Release and verification evidence

| Scope | Status | Evidence |
| --- | --- | --- |
| v1.0.1 / v1.0.2 assets | Published | [GitHub Releases](https://github.com/kubeberth/kubeberth/releases) |
| Five 0.1.0 plugin packages | Published | [Plugin v0.1.0](https://github.com/kubeberth/plugins/releases/tag/v0.1.0) |
| Four-target runtime, cluster and database combinations | Pending verification | [Compatibility table](./compatibility.md) |
| Build process | Workflow configured | [Release workflow](https://github.com/kubeberth/kubeberth/blob/v1.0.2/.github/workflows/release.yml); see compatibility for toolchain requirements |

Start with the [browser walkthrough](../experience.md) to explore the example delivery workflow without an environment.
