# Changelog

The current stable release is **v1.2.0**. This page tracks the platform; [release promotion](./releases.md) manages application versions separately.

## v1.2.0

- Use [Production](./production.md) to inspect live workloads and review a restart, replica change or configuration restore. Team leads request changes for their own team. Administrators and operators review and execute them.
- Release targets, explicitly designated spaces and production clusters confer production protection. Direct tool writes and automatic sleep are restricted. An approved change must still match the target and parameters that were reviewed.
- The workspace highlights outstanding reviews, missing recovery points and recent changes. Resource management distinguishes requested storage from binding status. Task and console audit views expose action results.
- Fixes include MCP status polling after approval, empty snapshot handling and the service port for the optional local registry.

Before upgrading, review existing production bindings and grants. Reject and resubmit production release requests created before this version. Read [Compatibility and upgrades](./compatibility.md).

[Release](https://github.com/kubeberth/kubeberth/releases/tag/v1.2.0) · [Changes since v1.1.1](https://github.com/kubeberth/kubeberth/compare/v1.1.1...v1.2.0)

## v1.1.1

The console and CLI now use consistent coding-agent branding and clearer onboarding text. Sign-in and initialization failures distinguish connection problems, invalid sign-in details and temporary service unavailability in the selected language; messages also update when switching languages. Theme labels are now Light Mode and Dark Mode.

Fresh installations start by creating the first platform administrator. Instances with an existing administrator show sign-in instead. See the [quickstart](./quickstart.md) for the first-launch flow, or use the [CNB installation guide](./china-install.md) for domestic downloads.

[Full changes: v1.1.0…v1.1.1](https://github.com/kubeberth/kubeberth/compare/v1.1.0...v1.1.1)

## Choose a version

GitHub `latest` currently points to v1.2.0. Without `KUBEBERTH_VERSION`, the installer follows stable releases. Pin a version for production or reproducible installation. For domestic downloads, follow the [CNB v1.2.0 installation guide](./china-install.md).

| Version | Status and changes |
| --- | --- |
| [v1.2.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.2.0) | Current stable release with production operations, review and verification improvements |
| [v1.1.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.1) | Previous release with console branding, guidance and localized error feedback; GitHub/CNB assets available |
| [v1.1.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0) | Historical stable release: workload constraints, task audit, resource governance and safer onboarding |
| [v1.1.0-rc.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0-rc.1) | Historical prerelease; evaluate moving existing installations to stable |
| [v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2) | 2026-12-17: improved proxy redaction, diagnostics, TCP addresses, wake-up, gateway ports, PVC and temporary routes; expanded MCP tools |
| [v1.0.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.1) | 2026-12-17: container escape checks, schema version checks, pre-migration SQLite backups and the backup command |
| v1.0.0, v0.4.0, v0.3.0, v0.2.0 | Historical source tags without listed release assets |

## v1.1.0

- **Workload constraints:** optional per-space Secret and ServiceAccount allowlists and disabled ServiceAccount automount. Strict rules require complete native manifests; writes that cannot be inspected reliably need administrator handling.
- **Egress networking:** an optional NetworkPolicy allows only DNS to `kube-system`. It requires CNI enforcement. Review dependencies before enabling it and test actual connections afterward.
- **Task audit:** the proxy, OpenAPI and MCP accept explicit labels. Timelines stay within a space and issuing credential and distinguish submission, decisions and elapsed leases.
- **Resource governance:** requests, actual CPU/memory, sample coverage and requested PVC capacity are shown separately. Missing or partial samples remain unknown; idle clues require human review.
- **Onboarding and approvals:** improved HTTPS verification and skill text, `login --ca-file`, `reset-password --password-stdin`, and protection against duplicate requests and concurrent decisions.
- **Installation and bootstrap:** explicit sources, integrity checks and offline packaging; loopback by default for `init-cluster`, with existing Gateway API CRDs checked before reuse.

Assets include Linux/macOS AMD64/ARM64 binaries, `install.sh` and `sha256sums.txt`. See the [release notes](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0), [control scope](./control-scope.md) and [tested combinations](./compatibility.md).

## Older access packs

v1.0.2 has known limitations in readonly OpenAPI request checks, HTTPS kubeconfig verification and authorization material in skill files. v1.1.0 fixes these, but does not rewrite old packs. Reissue them after upgrading and follow the [access-file migration guidance](./ai-workflow.md#skill-safety). The [field tutorial](./field-test.md#release-boundaries) documents the older behavior.

## Upgrades and recovery

1. Record the running version, database type/path, startup options, plugin versions and cluster dependencies.
2. Back up the platform database and matching encryption material, and test restoration. Use `kubeberth backup` for SQLite or native PostgreSQL / MySQL tools.
3. Start the target version against an isolated restored copy. Check login, grants, approvals, routes, releases and audit before scheduling the switch. Changing database drivers does not migrate existing data.
4. After upgrading, check the version and key operations. To roll back, stop writes, preserve the failed state, restore pre-upgrade data and encryption material, then start the matching older binary.

Schema checks reject databases newer than the binary supports. Replacing the binary alone is not a data rollback. Automatic SQLite backups cover specific migration paths and do not replace manual backups. Protect application databases, PVC data and Secrets separately; see [application rollback scope](./releases.md#what-rollback-restores).

The stable release reused bounded RC results without a new stable-release upgrade trial. Available results are listed in the [compatibility table](./compatibility.md#integration-evidence).

<!-- Preserve existing section links. -->
<span id="platform-changelog"></span>
<span id="v1-1-0-stable-release"></span>
<span id="historical-v1-1-0-rc-1-release-candidate-2026-12-18"></span>
<span id="known-limits-of-the-published-release"></span>
<span id="integration-results-and-boundaries"></span>
<span id="rc-cluster-and-resource-acceptance-boundaries"></span>
<span id="upgrade-and-recover"></span>
<span id="release-and-verification-evidence"></span>
