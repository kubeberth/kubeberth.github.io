# Release notes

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

The installer defaults to `v0.1.0-beta.1`. Use versioned downloads. GitHub reserves `latest` for stable releases. Assets include Linux and macOS binaries for AMD64 and ARM64, `install.sh` and `sha256sums.txt`.

Follow [regional and offline installation](./china-install.md) to verify the installer and binary. Plugins and your own application releases have independent versions.

## Scope of verification

See the [field test](./field-test.md) for the environment and results. Only operations routed through KubeBerth are governed. Isolate independent cluster credentials and verify the application response after a rollout.

## Upgrades and recovery

Data formats and configuration may change during the beta. Test backup and recovery in isolation. Space snapshots cover selected Kubernetes configuration. Back up application databases and volumes separately. See [compatibility](./compatibility.md) and [production operations](./production.md).
