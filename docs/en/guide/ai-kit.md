# Team AI Kit: Skills & MCP Access Pack

::: info Team AI Kit in beta.6
Use KubeBerth **v0.1.0-beta.6** on both the server and the CLI for Team AI Kit, `install-ai-env.sh`, `GET /openapi/v1/ai-kit` and `kubeberth sync`.
:::

**Curate engineering Skills and governed MCP templates once per team. Every developer receives them automatically inside their KubeBerth Access Pack for Cursor, Claude Code, Codex, and Antigravity — with rules strictly separated from private credentials.**

When adopting AI coding agents across a team, distributing a bare `kubeconfig.yaml` quickly surfaces three gaps:
- New developers do not know which Skills to install, causing inconsistent Dockerfiles, probes, logging, and database migrations;
- External read-only MCP configs (logs, docs, metrics) live ad hoc on individual laptops, risking plaintext API keys leaking into prompts or Git;
- Updating team standards forces developers to rotate tokens if rules are tightly coupled to credentials.

KubeBerth manages this per team under **Teams & Access → Teams** (click the **AI Kit** button on a team row, or expand **Details → Configure →**, which opens `#/teams/aikit?team=<teamId>`). Team AI Kits serve members who hold a space AI grant and use local coding agents; members without an AI grant can still view their spaces, logs, and release versions in **My Workspace**.

![Team Skill & MCP configuration (beta.6 UI with sample data)](/media/console/en/aikit.webp)

*Figure: Team Skill Library and external MCP catalog configuration (beta.6 UI with sample data).*

## 1. Strict separation of rules and credentials

Every Access Pack (`.zip`) issued by KubeBerth maintains a clean two-layer boundary:

```text
ai-access-pack.zip
├── kubeconfig.yaml                # The ONLY file containing private credentials (store 0600 locally, never commit)
├── README.md                      # Space onboarding summary and security reminders
├── manifest.json                  # Bundled Skill/MCP inventory and kitHash fingerprint
├── install-ai-env.sh              # One-command local setup script (leaves global ~/.kube/config untouched)
├── SKILL.md / SKILL.en.md         # Space runtime rules with team custom instructions injected
├── skills/
│   ├── kubeberth-space/SKILL.md   # Space runtime Skill
│   ├── dockerfile-production-ready/SKILL.md
│   ├── k8s-workload-standards/SKILL.md
│   └── <team-custom-skill>/SKILL.md
└── mcp/
    ├── mcp.template.json          # Zero-secret MCP template using ${KB_TOKEN} / ${ENV_VAR} placeholders
    └── clients.md                 # Setup notes for Cursor, Claude Code, Codex, and Antigravity
```

::: warning Security boundaries
1. **Zero credential leakage**: Aside from root `kubeconfig.yaml`, no Skill file, MCP template, manifest, or setup script contains plaintext tokens or API keys.
2. **Governed vs. external MCP responsibility**:
   - **Built-in KubeBerth MCP (`/mcp`)**: Reuses the space-scoped token and is enforced by KubeBerth RBAC, guardrails, and audit logging.
   - **External cataloged MCPs**: KubeBerth distributes **credential-free connection templates only** and rejects plaintext secrets at save time; actual authentication and authorization are enforced independently by the target MCP server.
:::

## 2. Built-in cloud-native Skills & custom imports

KubeBerth seeds 6 curated cloud-native Skills out of the box (read-only built-ins that teams can toggle on/off or clone into custom team variants):

| Skill slug | Category | What it standardizes |
| --- | --- | --- |
| `dockerfile-production-ready` | Container & Build | Multi-stage builds, non-root execution, pinned base tags (no `:latest`), layer caching |
| `k8s-workload-standards` | K8s & Reliability | Required `requests/limits`, liveness/readiness probes, graceful shutdown, anti-affinity |
| `secret-and-config-hygiene` | Security & Data | Bans plaintext secrets in Git or ConfigMaps; enforces Secret Vault `secretKeyRef` blind refs |
| `safe-db-migration` | Security & Data | Expand & Contract compatible migrations to avoid table locks and destructive drops |
| `service-observability-basics` | Backend | Consistent `/healthz`, `/readyz`, structured JSON logs, and `X-Request-ID` propagation |
| `microservice-delivery-checklist` | K8s & Reliability | Pre-promotion readiness checks before cutting an immutable release |

Admins and team leads can extend the library in three ways:
1. **Create or upload `.md` files**: Author global or team-private Skills directly in the console or import local Markdown files.
2. **Clone a built-in Skill**: Fork any built-in Skill into a team-private copy with stack-specific conventions.
3. **Import from HTTPS / GitHub URL**: Fetch a static Markdown snapshot from a public HTTPS or GitHub file URL (protected by server-side SSRF filtering against private, loopback, and cloud metadata addresses).

## 3. External MCP Catalog (zero plaintext secrets)

Inside a team's AI Kit configuration page, switch to the **MCP Catalog** sub-tab. The **Built-in KubeBerth MCP** is pinned at the top, followed by optional global or team external MCP servers added via **Register MCP** (such as read-only log query, metrics, or internal wiki MCPs):

- Supports `http`, `sse`, and `stdio` transports;
- Supports `none`, `kubeberth_token` (`${KB_TOKEN}`), `env_bearer`, and `env_headers` auth modes;
- Server-side validation rejects (`400`) any header, URL, or argument that appears to embed a plaintext secret instead of an `${ENV_VAR}` placeholder.

## 4. One-command setup & token-free sync (`kubeberth sync`)

### Initial setup: `install-ai-env.sh`

After extracting an Access Pack, run locally:

```bash
bash ./install-ai-env.sh --client auto
```

The script safely performs three steps:
1. Writes `kubeconfig.yaml` and `kubeberth.env` with `0600` permissions under `~/.kubeberth/spaces/<namespace>/` without modifying your global `~/.kube/config`;
2. Installs the space runtime Skill and all bound team Skills into `~/.agents/skills/` (plus detected Claude/Cursor directories);
3. Writes the credential-free `mcp.template.json` and reminds you which local environment variables (such as `${LOKI_MCP_TOKEN}`) external MCPs expect.

### Syncing updated team rules without rotating tokens

Whenever a team lead updates Skills, MCP catalog entries, or team instructions, developers **do not need to rotate or reissue their kubeconfig token**:

- **CLI sync** (`kubeberth.env` already exports `KB_API` and `KB_TOKEN`; running `kubeberth sync` resolves the base server URL automatically — if passing `--server` explicitly, supply the server root URL without `/openapi/v1`):
  ```bash
  source ~/.kubeberth/spaces/<namespace>/kubeberth.env
  kubeberth sync
  ```
- **My Workspace download**: Open **My Workspace** (`/#/portal`) → **Team AI Skills & MCP Catalog**, inspect the latest skills per team, and click **Download rules sync (.zip)** (contains zero credentials; extract and run `./install-ai-env.sh` to refresh local skills).

[Connect an AI agent](./ai-workflow.md) · [Administrator setup](./admin-handbook.md) · [OpenAPI & MCP reference](../reference/openapi-mcp.md)
