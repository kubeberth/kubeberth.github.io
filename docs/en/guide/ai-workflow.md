# AI Agent Integration & Deployment

Developers and product engineers do not need direct cluster credentials or manual YAML workflows. KubeBerth delivers a scoped **AI Access Pack** that integrates natively with Cursor, Claude Code, and Antigravity.

## 1. Obtain Your Scoped Access Pack

Choose either method provided by your administrator:

- **Web Portal (`/portal`)**: Authenticate with your team invite code or SSO, select a Space Template, and download your `kubeberth-access-pack.zip`.
- **CLI (`kubeberth login`)**:
  ```bash
  kubeberth login --server https://kb.yourcompany.com --code <INVITE_CODE>
  ```

Each Access Pack contains:
- `kubeconfig.yaml`: Scoped Kubernetes credentials routed through KubeBerth's Guardrail Proxy.
- `SKILL.md` / `.cursorrules`: Structured governance instructions for AI coding assistants.
- Bearer Token: Unified authentication for the K8s Proxy, OpenAPI (`/openapi/v1/*`), and Streamable HTTP MCP (`/mcp`).

## 2. Connect Your AI Assistant

Configure the KubeBerth MCP server (or load `SKILL.md` in your workspace) so your assistant automatically queries space quotas, vault key schemas, and guardrails before deploying.

## 3. Standard AI Deployment Loop

1. **Discover Context**: The AI calls `GET /openapi/v1/space` and `GET /openapi/v1/secrets` to read quotas, bound registries, and available `secretKeyRef` keys.
2. **Build & Push**: Push images to the bound OCI registry (or trigger an in-cluster build via `POST /openapi/v1/builds`).
3. **Request Storage & Routes**: Submit PVC or HTTP/TCP Gateway API route requests via `POST /openapi/v1/requests`. Compliant Dev requests auto-approve immediately.
4. **Deploy & Diagnose**: Apply standard Deployments and Services through the scoped `kubeconfig`, and use `GET /openapi/v1/space/diagnose` to inspect redacted crash logs and Kubernetes events.

Next: [Multi-Environment Release Promotions](./releases.md)
