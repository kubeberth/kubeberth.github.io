# Architecture & AI Guardrails

KubeBerth sits cleanly in front of your Kubernetes clusters as a **zero-bloat governance plane**:

1. **Transparent K8s Guardrail API Proxy**: Every developer / AI agent receives a scoped `kubeconfig` pointing at KubeBerth's proxy using native Kubernetes Impersonation and per-token RBAC. Risky direct mutations (`PVC`, `Ingress`, `HTTPRoute`, `NodePort`, `hostPath`, `DELETE PVC/StatefulSet`) are intercepted with structured `403` responses guiding the AI agent to call KubeBerth's OpenAPI.
2. **Tri-Color Approval Engine**:
   - **Green (Auto-Approve)**: Compliant Dev requests within Space quota provision in 0 seconds.
   - **Yellow (TTL Lease)**: Temporary preview exposures auto-expire and clean up listeners.
   - **Red (Manual Gate)**: Non-Dev environments, TCP routes, or over-quota requests notify Feishu / DingTalk / WeCom approvers.
3. **Blind Secret Vault & Log Redaction**: Vaulted secrets are injected via `secretKeyRef` without ever exposing plaintext values to AI context windows; pod logs and diagnostics automatically redact vaulted secret strings (`***REDACTED***`).
4. **Pure Kubernetes Gateway API**: Native `GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2` with zero legacy Ingress fallback.
5. **Immutable Release Promotions (`Dev → Test → Prod`)**: Confine AI experimentation to Dev; promote digest-locked immutable releases across environments with per-env Vault overlays, Production Freeze lock, 10s snapshot rollback, and standard Helm Chart export.
