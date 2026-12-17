# AI OpenAPI & MCP Reference

Every AI Access Pack Bearer token authenticates seamlessly across:
- **Scoped K8s API Proxy**: `/k8s-proxy/{clusterID}/t/{token}/*`
- **AI Self-Service OpenAPI**: `/openapi/v1/*`
- **Streamable HTTP MCP Server**: `/mcp` (JSON-RPC 2.0)

## Key Endpoints

- `GET /openapi/v1/space` — Authorized space quota, arch, guardrails, approved volumes/routes, bound registry & approver contact
- `GET /openapi/v1/secrets` — Blind Secret Vault metadata (names & keys only, never plaintext)
- `POST /openapi/v1/requests` — Submit `storage`, `route` (`http`/`tcp`), or `quota` requests
- `GET /openapi/v1/space/diagnose` — Aggregated pod events, redacted crash logs, and Service endpoint health
- `POST /openapi/v1/builds` — Trigger an in-cluster Kaniko build job
- `GET /openapi/v1/readiness` — Pre-delivery hygiene audit
