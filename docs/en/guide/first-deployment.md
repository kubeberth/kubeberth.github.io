# First deployment

**Walk through a complete first delivery loop by actual task.** Initialize the first administrator or accept a team invite, create a project space, configure team Skills and MCPs under Teams & Access and issue an access pack, deploy a sample Nginx service under guardrails, and connect QA sign-off, production approval, and audit verification. You can complete the core deployment walkthrough without a public domain, persistent volume, or real production cluster.

| What you have right now | Where to start |
| --- | --- |
| A development cluster or a fresh Linux host to install KubeBerth | [1 · Install KubeBerth and create the first admin](#install) |
| A Platform Admin or Team Admin account signed into the console | [2 · Create a space, configure Team Skills/MCP & issue packs](#team) |
| A team invite link, or an existing member account | [3 · Sign in or accept an invite to get your access pack](#claim) |
| A space-scoped AI Access Pack | [4 · Verify permissions](#verify) → [5 · Scoped deploy](#deploy) → [6 · Verify, promote & audit](#check) |

::: info Version and console navigation
The hosted online installer defaults to stable release [**v0.1.0**](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) (production spaces live under **Spaces**, team Skills & MCPs under **Teams & Access → Teams**, cluster usage/storage/routes/components under **Clusters**, **Repositories** and **Extensions** under **Platform Settings**, and approval bots under **Approvals → Notification Channels**). Several screenshots below remain labeled as historical **beta.6 UI (sample data)**.
:::

## v0.1.0 onboarding: five-step flow {#v0-1-0-onboarding}

![v0.1.0 five-step onboarding · Demo data](/media/console/first-app-en.webp)

*Figure: v0.1.0 five-step onboarding (demo data).*

1. **Connect cluster** → **2. Optional setup (all three items are skippable)**: gateway, image registry, and existing HTTPS Git source (**no hosted Git**) can all be skipped and configured later → **3. Create team & project space** → **4. Invite members & claim packs** → **5. First deployment & verification**.
2. **Repositories & three paths (entries per team, bindings per space)**: Reuses `#/pools/registries` as **Platform Settings → Repositories** (**Image Registries** / **Source Repositories** `?section=source`) with no new menu. Admins register credential-free HTTPS Git URLs per team; **registering a URL does not grant access, host code, or auto-pull**:
   - **Deploy an existing image directly**: No source binding needed; use any node-pullable image.
   - **In-cluster build**: Existing HTTPS Git → bound registry (**no hosted Git**).
   - **External build**: Build locally or in CI, push, and deploy.
3. **Independent space bindings & build bounds**: Creating/editing a space can skip, pick a same-team entry, or type manually (switching teams or clearing selection clears preset-derived fields; deleting an entry never alters existing spaces; unrelated edits preserve legacy bindings). For builds (console, OpenAPI, or MCP `start_source_build`, requiring only `appName`):
   - **Image target bounds**: When a registry is bound, explicit or generated targets **must stay within the space's bound registry and directory prefix** (rejects cross-registry, cross-directory, and credentials).
   - **Branch rule on repo switch**: Omitting `gitUrl` reuses the bound repo; omitting `gitRef` inherits `sourceBranch` on the same repo, while **switching to a different repo defaults to `main`** (always passing `#refs/heads/<branch>`; UI auto-resets unless manually edited).
   - **Unbind & guards**: Switching to an anonymous registry, unbinding, or changing `registryUrl` clears the stored `registrySecret` reference (**does not delete existing cluster Secrets**). Pull-secret sync failure returns `502` and keeps the old binding. Deleting referenced registries or teams returns `409`; nonexistent `registryId` returns `404` with zero cluster writes.

![v0.1.0 Platform Settings → Repositories (source repo sample data)](/media/console/repo14-source-repos.png)

*Figure: v0.1.0 Platform Settings → Repositories → Source Repositories (sample data; credential-free HTTPS URLs and default branches only).*

![v0.1.0 New space source & registry binding (sample data)](/media/console/gw13-space-create.png)

*Figure: v0.1.0 New space modal allowing optional HTTPS Git binding and image push target selection (sample data).*
5. **Registry & source-build boundaries**: **For production, connect an existing image registry reachable from every cluster node.** Built-in Zot is a **controlled internal, single-tenant trial option only** (currently AMD64-only, no auth and no HTTPS by default; do not use directly as a multi-tenant or production registry). Verify default `StorageClass`, node DNS resolution, and protocol, and distinguish **binding succeeded** from **node can pull** — never globally disable TLS verification or open arbitrary network access. An isolated air-gapped K3s test verified: invited member claims a scoped pack → pulls a `Dockerfile` via OpenAPI from a reachable HTTPS Git `main` branch → builds with Kaniko `1.23.2` (with the test registry's public CA pre-installed) and pushes to a connected test registry → node pulls the same digest and deploys → independent client reaches the app via `HTTPRoute`. **Built-in Zot, private Git login, and language dependency downloads remain unverified**, so general offline builds are not guaranteed.

## 1. Install KubeBerth and create the first admin {#install}

Follow the [installation instructions](./quickstart.md#install) and run `kubeberth version` to verify your binary, then choose the path that matches your environment:

- **Existing development cluster** — Confirm your current `kubeconfig` context points to a development cluster and follow [step 2A](./quickstart.md#existing) to start `kubeberth serve`. The host cluster is registered automatically as `host-cluster` (`dev`).
- **Fresh Linux host** — Follow [step 2B](./quickstart.md#empty-host) starting with `"$HOME/.local/bin/kubeberth" init-cluster --dry-run` (Envoy Gateway is not installed by default; never downgrade existing Gateway API CRDs), install to `/usr/local/bin/kubeberth` before removing `--dry-run`, and reach `http://127.0.0.1:18080` via SSH tunnel. If you already have a cluster, use step 2A.

Open the console on a restricted network (default local address [127.0.0.1:8080](http://127.0.0.1:8080)). **On a fresh empty database, the console automatically prompts you to create the first Platform Admin** (there is no default password; passwords require at least 6 characters). Before inviting remote teammates, configure [a reachable HTTPS URL](./quickstart.md#team-deployment-and-maintenance) and verify `--public-url`.

**Check your setup** — Verify nodes/Pods are ready and the database file exists (`v0.1.1` `doctor` is read-only; keeping path checks prevents empty DB creation on older `v0.1.0` binaries), then run `kubeberth doctor` with matching `--db-dsn` and `--kubeconfig`; both `Database` and `Kubernetes API` should show `[ OK ]`. In **Clusters** (`#/clusters`), confirm the target cluster is connected and marked as development.

## 2. Create a space, configure Team Skills/MCP & issue packs {#team}

Sign in as a Platform Admin (`admin` / `ops`) or Team Admin (`lead`) and complete these three tasks:

1. **Create a development Project Space**: Open **Spaces** (`#/spaces`) → **New Space**. Select the development cluster and owning team, enter a name such as `hello-dev` (which maps to an isolated Kubernetes Namespace), set the environment to **Development**, leave at least `100m` CPU, `64Mi` memory, and `1` Pod in quota limits, keep the default AI safety guardrails enabled, and save. (To rehearse full promotion later, you can also create `hello-test` and `hello-prod` under the same team.)
2. **Configure Team Skills & MCP**: Open **Teams & Access** (`#/teams`) → **Teams** to create or review your team (approver contact and optional two-tier team resource budget, which caps the sum of space quotas). Note that **there is no standalone Skill Market item in the left sidebar** — click the **AI Kit** button on the team row (e.g. `4 Skill · 1 MCP`, or expand **Details → Configure →**, route `#/teams/aikit?team=<teamId>`). Toggle built-in or custom Skills in **Skill Library**, and verify the governed KubeBerth `/mcp` plus any `${ENV_VAR}` external MCP templates in **MCP Catalog**. See [Team AI Kit](./ai-kit.md).
3. **Distribute real-name AI Access Packs (choose one)**:
   - **Option A · Invite link with auto-issued packs (recommended)**: Go to **Teams & Access → Members** (`#/teams/members`) and click **Invite links**. Choose the team, max uses, and link validity, check `hello-dev` under **Auto-issue AI Access Packs for spaces** (production spaces are excluded for safety), keep **Default AI Permissions** set to **App deploy** (write/delete/port-forward enabled; Pod `exec` and plaintext secrets disabled), click **Generate**, and share the copied `/#/portal?invite=kb-inv-...` link privately.
   - **Option B · Manual member & grant issuance**: Under **Members → Add Member**, create the member account (check **Allow Admin Console Login** — which enables web sign-in according to role — and set a ≥6-character password if they need browser access to **My Workspace**; leave unchecked for pack-only access). Then click **Issue grant** on that row (or go to **AI Access Grants → Issue Access Pack** `#/teams/access`, or click **Issue Member Grant** inside the space) to generate and deliver the pack privately.

**Check the result** — `hello-dev` appears under **Spaces**, and you either have a space-bound invite link ready to share or have downloaded the member's AI Access Pack (`.zip`).

![Team Lead Workbench (beta.6 UI with sample data)](/media/console/en/lead.webp)

*Figure: Team Lead Workbench view summarizing team spaces, pending requests, and release progress (beta.6 UI with sample data).*

## 3. Sign in or accept an invite to open My Workspace {#claim}

Regular team members signing in to **My Workspace** (`#/portal`) **do not need an AI Access Pack first**: the landing view immediately shows their assigned spaces, on-demand service status and Pod logs, and read-only current/historical versions. **Local AI Access Packs are an on-demand authorized tool** used when a team issues a space grant.

KubeBerth separates **regular account sign-in** from **invite-code onboarding** — pick the entry point matching what you have:

- **Case A · You have an invite link or invite code (`kb-inv-...`)**:
  - **New unauthenticated member**: Open the invite link (`/#/portal?invite=kb-inv-...`) directly, or click **Open My Workspace** (`#/portal`) below the main sign-in form. Verify the invited team, role, and bound spaces in the preview banner, fill in `Invite Code *`, `Username *`, and an optional password (≥6 chars so you can sign in directly next time), and submit to join.
  - **Already signed-in member**: Opening a new `/#/portal?invite=kb-inv-...` link while signed in displays an invite banner at the top of **My Workspace**. Click **Accept & claim packs** (or **Accept & join team**) to add the team membership incrementally and receive new space packs without overwriting existing teams or active grants.
- **Case B · You already have a regular account (no invite code)**:
  - Sign in on the **main console sign-in page (`/#/`)** with your username and password (or Enterprise SSO) — **do not** use the unauthenticated `/#/portal` form, which requires an invite code.
  - After signing in, regular team members (`dev` / `qa`) land automatically in **My Workspace** (`#/portal`). Platform Admins and Team Admins enter the management console and can switch to **My Workspace** anytime from the bottom of the left sidebar.

When a space-bound invite is accepted or a pack is issued, an access card appears:
1. Click **Download Pack (.zip)** and extract it into a **private local folder outside your Git repository** readable only by you.
2. In beta.6, you can run `bash ./install-ai-env.sh --client auto` in the extracted folder: it isolates `kubeconfig.yaml` and `kubeberth.env` under `~/.kubeberth/spaces/<namespace>/` (`0600`) and installs credential-free `skills/*/SKILL.md` into your local AI client skill directory. You can also configure local MCP settings directly; see [Connect an AI agent](./ai-workflow.md).

> [!IMPORTANT]
> Plaintext credentials are shown only at issuance. If you lose them, click **Renew** on that space in **My Workspace** to issue a replacement pack (which revokes the previous credential). Never commit `kubeconfig.yaml`, `kubeberth.env`, or token-bearing MCP configs to Git or paste them into AI chat prompts.

## 4. Verify your permissions before deploying {#verify}

Once KubeBerth's built-in MCP (`/mcp`) is configured in your trusted local client, ask your coding assistant to run a read-only check first:

> Call only `get_space_context`. List the member, cluster, space, namespace, allowed operations, and write restrictions. Do not modify resources or read/print local credential files.

Confirm that the member, space, and `namespace` match your access card, and check that `permissions.allowWrite` and `permissions.allowPortForward` are `true`. Stop and check with your administrator if `directWritesRestricted` is `true`, the space is sleeping, or it is marked as production.

Next, verify `kubectl` connectivity through the guardrail proxy (keep `--kubeconfig` explicit so you do not accidentally hit another cluster profile on your machine):

```bash
kubectl --kubeconfig ./kubeconfig.yaml config view --minify -o jsonpath='{..namespace}{"\n"}'
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

**Check the result** — The printed namespace matches `hello-dev` and `get pods` succeeds (`No resources found` is expected in an empty space).

## 5. Deploy your first application under guardrails {#deploy}

Confirm the cluster nodes can pull `nginx:1.27-alpine`. KubeBerth MCP handles context inspection, diagnostics, and managed resource requests, while native Kubernetes workloads and Services go through `kubectl` via the guardrail proxy (attempts to create PVCs directly, expose `NodePort` / public routes directly, or mount `hostPath` return `403` with instructions to use `request_storage` or `request_route`).

Create a minimal Deployment and `ClusterIP` Service in the development space:

```bash
kubectl --kubeconfig ./kubeconfig.yaml create -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kb-hello
spec:
  replicas: 1
  selector:
    matchLabels: {app: kb-hello}
  template:
    metadata:
      labels: {app: kb-hello}
    spec:
      automountServiceAccountToken: false
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          resources:
            requests: {cpu: 25m, memory: 32Mi}
            limits: {cpu: 100m, memory: 64Mi}
          readinessProbe:
            httpGet: {path: /, port: 80}
---
apiVersion: v1
kind: Service
metadata:
  name: kb-hello
spec:
  type: ClusterIP
  selector: {app: kb-hello}
  ports:
    - port: 80
      targetPort: 80
YAML
kubectl --kubeconfig ./kubeconfig.yaml get pods -l app=kb-hello
kubectl --kubeconfig ./kubeconfig.yaml get service kb-hello
```

**Check the result** — The Pod reaches `READY 1/1`, `kb-hello` is a `ClusterIP` Service, and opening **Spaces → `hello-dev`** in the console lets you inspect services, fetch Pod logs on demand, run Kaniko source builds, and jump to release promotion.

![Project Spaces view (beta.6 UI with sample data)](/media/console/en/spaces.webp)

*Figure: Project Space view showing services, on-demand logs, source builds, and release entry (beta.6 UI with sample data).*

## 6. Local verification, QA sign-off, production approval & audit {#check}

### 6.1 Test locally via port-forward

Forward an unused local port (such as `18081`) to the Service through the governed proxy:

```bash
kubectl --kubeconfig ./kubeconfig.yaml port-forward --address 127.0.0.1 service/kb-hello 18081:80
```

Open `http://127.0.0.1:18081` or run `curl --fail -I http://127.0.0.1:18081/` in another terminal to confirm HTTP 200 and the Nginx welcome page, then press `Ctrl+C` to stop forwarding.

### 6.2 QA verification and production release approval

To promote across environments without giving AI tools direct write access to test or production, use the release pipeline in the console (full details in [Releases and Helm](./releases.md)):

1. **Cut a snapshot and deploy to Test**: A Team Admin or Platform Admin opens **Releases** (`#/releases`) → **New Release Track**, links the team's dev, test, and prod spaces with test verification required, clicks **Cut version** (e.g. `v1.0.0`), reviews the test YAML diff, and clicks **To Test**.
2. **Test acceptance**: QA or team members open **My Workspace** (`#/portal`) and inspect **Current releases for review & preview** for the version, test space, and access URLs. After testing the application and reporting results, the release handler clicks **Verify** in **Releases** (which rechecks workload generation, images, and ready Service backends).
3. **Production approval dispatch and readiness verification**: After reviewing the production YAML diff, a Team Lead clicks **Request** to submit a production release request (leads cannot self-approve production releases); a Platform Admin or Ops reviewer opens **Approvals → Manual Queue** (`#/approvals`) and approves the request. Approval means the **change is approved and dispatched**, not yet confirmed live — check **Releases** or open the protected production space under **Spaces** to verify rollout readiness and record the result (see [Production operations](./production.md)). Approval notification bots are managed exclusively under **Approvals → Notification Channels** (`#/approvals?tab=notifiers`).

### 6.3 Check the audit trail

- **Platform Admins & Ops (`admin` / `ops`)**: Open **Audit Log** (`#/audit`) in the left sidebar to filter by space, source (`AI·MCP`, `AI·kubectl`, `Console`), actor, or **Blocked only**, verifying the `get_space_context` call, Deployment/Service creation, any `403` guardrail blocks, and approval decisions.
- **Team Admins (`lead`)**: Global **Audit Log** is restricted to Platform Admins/Ops; inspect team activity under **Spaces → Governance → Activity** and **Approvals → All Requests**.

When finished with the sample objects in your development space, confirm the namespace and clean them up:

```bash
kubectl --kubeconfig ./kubeconfig.yaml delete service/kb-hello deployment/kb-hello
```

## Troubleshooting {#troubleshoot}

| What you see | What to do next |
| --- | --- |
| An existing member account is asked for an invite code at `/#/portal` | Unauthenticated `/#/portal` is only for invite-code onboarding. Existing accounts with web login enabled must sign in at `/#/` with username/password or SSO. |
| Sign-in fails with "not enabled for console sign-in" | Ask an admin to edit the member under **Teams & Access → Members**, enable web login (**Allow Admin Console Login**), and set a password (unchecked accounts are pack-only). |
| A member cannot reach the platform or sees a TLS error | Check `--public-url`, certificate SANs, and the server URL embedded in the pack from the member's machine; reissue the pack without disabling TLS verification. |
| HTTP `403` or write restriction | Read the denial message: for managed PVCs or public routes, follow the [request and approval flow](./guardrail-proxy.md); for production locks, promote via **Releases** or submit a reviewed change inside the space. |
| `ImagePullBackOff` or unreachable Service | Open the target space in **Spaces** and click **Diagnose** (or call MCP `diagnose_space`) to inspect image events and `readyCount` on the Service. |

To expose shared HTTP/TCP endpoints, [configure cluster gateway components](./plugins.md). For scaling, restarts, and the exact scope of configuration snapshots in protected spaces, see [Production operations](./production.md).
