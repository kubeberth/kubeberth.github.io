# Blind Secret Vault & Log Redaction

When AI coding assistants interact with Kubernetes clusters, sensitive credentials face two distinct **external LLM leakage paths**:

1. **Direct Secret inspection**: An agent runs `kubectl get secret -o yaml` to verify environment variable names, pulling raw database passwords and API keys into its chat context.
2. **Crash log leakage**: A failing container prints a connection string with embedded credentials (`FATAL connect postgres://app:Sup3rS3cret@db:5432`), and the agent ingests it during troubleshooting.

KubeBerth's **Blind Secret Vault** closes both vectors: **AI agents can wire production secrets accurately without ever observing a single plaintext value.**

---

## 1. Encryption at Rest (AES-256-GCM)

Secrets entered via **Project Space → Secret Vault** (along with managed cluster kubeconfigs) are encrypted at rest using **AES-256-GCM**:

- Provide a custom master key via `--encryption-key` or `KUBEBERTH_ENCRYPTION_KEY`.
- If omitted, KubeBerth generates a `0600`-permissioned `.kubeberth.key` in the data directory on first start.
- Vault entries sync into native Kubernetes `Secret` objects inside the Space namespace for standard runtime mounting.

---

## 2. Blocking Plaintext Reads & Exposing Key Schemas Only

By default, AI tokens have `AllowSecrets=false`. Any `kubectl` attempt to read or modify a `Secret` directly is rejected by the Guardrail Proxy:

```bash
$ kubectl get secret vault-app-secrets -o yaml
Error from server (Forbidden): KubeBerth Secret Vault guard: direct Secret plaintext reads/writes are disabled to prevent credential leaks to external LLMs. Query available Secret names & keys via GET https://kb.yourcompany.com/openapi/v1/secrets and reference them in your Pod env via valueFrom.secretKeyRef.
```

The AI agent instead queries `GET /openapi/v1/secrets` (or the `list_vault_secrets` MCP tool):

```bash
$ curl -H "Authorization: Bearer $KUBEBERTH_TOKEN" \
  https://kb.yourcompany.com/openapi/v1/secrets
```

Response (names and keys only — zero values):

```json
{
  "note": "Plaintext values are intentionally hidden. Reference these keys via env[].valueFrom.secretKeyRef.",
  "secrets": [
    {
      "name": "vault-app-secrets",
      "keys": ["DATABASE_URL", "REDIS_PASSWORD", "OPENAI_API_KEY"]
    }
  ]
}
```

Using this schema, the AI safely injects credentials via standard Kubernetes `secretKeyRef`:

```yaml
env:
  - name: DATABASE_URL
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: DATABASE_URL
  - name: OPENAI_API_KEY
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: OPENAI_API_KEY
```

---

## 3. Automatic Log Redaction (`***REDACTED***`)

When workloads fail to start, AI agents invoke `GET /openapi/v1/space/diagnose` (or the `diagnose_space` MCP tool). Before returning the last 50 log lines and Warning Events, KubeBerth loads all vaulted values for that Space in memory and masks every occurrence:

```text
# Raw container stdout (never sent to the AI)
2026-12-17T03:11:02Z FATAL dial tcp 10.96.4.12:5432: connect refused (dsn=postgres://app:P@ssw0rd9981@10.96.4.12:5432/crm)

# Sanitized diagnostic response returned to the AI
2026-12-17T03:11:02Z FATAL dial tcp 10.96.4.12:5432: connect refused (dsn=postgres://app:***REDACTED***@10.96.4.12:5432/crm)
```

The AI still diagnoses the network failure accurately while credentials stay completely inside your cluster.

---

## 4. Per-Environment Secret Overlays

Combined with [Multi-Environment Release Promotions](./releases.md), your application manifests reference a single logical key (`DATABASE_URL`). As a Release promotes from `Dev` → `Test` → `Prod`, KubeBerth overlays each target environment's isolated Vault — developers and AI agents never see production credentials.

Next: [Tri-Color Approvals & Native Gateway API](./tri-color-approvals.md)
