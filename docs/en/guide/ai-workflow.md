# Cursor, Claude Code & MCP Tutorial

This guide walks developers and product builders through claiming a guarded AI Access Pack, connecting Cursor or Claude Code via MCP, building images without local Docker, and deploying to Kubernetes with automated diagnostics.

---

## Step 1: Claim Your Scoped AI Access Pack

Once your administrator shares the KubeBerth URL and a team invite code (e.g., `kb-inv-xxxxxx`), choose either onboarding method:

### Option A: Single-Command CLI Onboarding (Recommended for Developers)

```bash
kubeberth login \
  --server https://kb.yourcompany.com \
  --invite kb-inv-xxxxxx \
  --username alice \
  --space crm-dev \
  --output-dir ./.kubeberth
```

This creates three ready-to-use files in `./.kubeberth/`:
- `kubeconfig.yaml` (`0600` permissions, pointing at KubeBerth's Guardrail Proxy)
- `SKILL.md` (bilingual AI instructions containing Space quotas, approver contact, and OpenAPI schemas)
- `mcp.json` (pre-configured MCP server entry with your Bearer token)

### Option B: Self-Service Web Portal (`/portal`)

1. Open `https://kb.yourcompany.com/#/portal`.
2. Enter your username and invite code (or sign in via corporate SSO).
3. Pick an administrator-approved Space Template, create your Dev Sandbox, and download `kubeberth-access-pack.zip`.

---

## Step 2: Connect Cursor or Claude Code via MCP

Merge the generated `mcp.json` into Cursor (`.cursor/mcp.json`) or Claude Code:

```json
{
  "mcpServers": {
    "kubeberth": {
      "url": "https://kb.yourcompany.com/mcp",
      "headers": {
        "Authorization": "Bearer <KUBEBERTH_TOKEN>"
      }
    }
  }
}
```

Keep `SKILL.md` in your repository root (or `.cursorrules`) so your assistant follows your Space's guardrails automatically.

---

## Step 3: Deploy End-to-End With a Single Prompt

Prompt Cursor or Claude Code directly:

> Use the KubeBerth MCP tools `get_space_context` and `list_vault_secrets` to inspect our authorized Space, bound container registry, and available secret keys. Deploy this project using `./.kubeberth/kubeconfig.yaml`, mount `DATABASE_URL` via `secretKeyRef`, and request an external HTTP route.

Your assistant will automatically execute the governed delivery loop:

1. **Discover Context**: Calls `get_space_context` to inspect cluster CPU architecture (`amd64`/`arm64`), remaining quotas, bound registry (e.g., Zot or Harbor), and base domain.
2. **Build Without Local Docker**: If Docker is unavailable or your laptop architecture differs from the cluster (e.g., Apple Silicon building for Linux `amd64`), the AI triggers `POST /openapi/v1/builds` to run an in-cluster Kaniko build from Git.
3. **Apply Compliant Manifests**: Applies a standard `Deployment` (with health probes and `secretKeyRef`) and `ClusterIP` `Service` via `kubeconfig.yaml`.
4. **Request Storage & Gateway Routes**: Calls `POST /openapi/v1/requests` for PVC or `HTTPRoute` provisioning; compliant Dev requests return `accessUrl` immediately.
5. **Self-Diagnose**: If pods fail or return `502`, ask the AI to call `diagnose_space` to inspect Warning Events, Service endpoints, and automatically redacted crash logs.

Next: [Release Promotions & Helm Delivery](./releases.md)
