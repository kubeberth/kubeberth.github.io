# Multi-Environment Release Promotions

KubeBerth separates rapid AI iteration in **Dev** from deterministic delivery in **Test** and **Prod** through immutable, digest-locked Releases.

## Release Lifecycle

1. **Pre-Delivery Readiness Check**: Run `GET /openapi/v1/readiness` (or check from the Console) to verify pinned image digests (no `:latest`), absence of `hostPath`, configured health probes, and clean workload state.
2. **Capture Immutable Snapshot**: Cut a versioned Release from Dev. KubeBerth freezes manifests and locks container images to immutable `sha256` digests.
3. **Promote `Dev → Test → Prod`**:
   - Environment-specific **Secret Vault Overlays** inject Test and Prod credentials automatically via `secretKeyRef`.
   - Production promotions enforce red-tier human approval and respect **Production Freeze** windows.
4. **10-Second Rollback & Helm Chart Export**: Roll back any environment to a prior Release snapshot in one click, or export a standard, white-box Helm v3 Chart (`.tgz`) for independent archival or customer delivery.

Next: [Official Plugin Catalog](./plugins.md)
