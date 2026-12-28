# Administrator guide

Once your cluster is connected, follow [First deployment](./first-deployment.md#team) to set up a team and project space, then verify that your first teammate can deploy an application under guardrails.

This guide maps daily governance tasks to the real routes of the KubeBerth management console. Complete the [Quickstart](./quickstart.md) first, then enable storage, gateways, and registries as needed.

## 1. Verify the cluster and platform URL

Open **Clusters** (`#/clusters`) and check that the target cluster shows `connected` with the expected environment (`host-cluster` defaults to `dev` on auto-registration). For test or production clusters, use **Connect Cluster** and choose the environment explicitly; to bootstrap a fresh host, choose **Bootstrap New Cluster**.

![Clusters usage and quota view (beta.6 sample data)](/media/console/en/clusters.webp)

*Beta 6 sample data: review cluster connectivity, resource usage, and quota allocations under **Clusters**. When expanding a space quota, check the owning team's total budget as well.*

A development cluster can also host protected production spaces (the left sidebar no longer has a standalone **Production** menu — all spaces are managed together under **Spaces**; see [Production operations](./production.md)).

Have a teammate open the console URL from their own machine before issuing access packs. If the server listens only on `127.0.0.1:8080`, configure a reachable HTTPS endpoint and `--public-url` first.

## 2. Set up teams, spaces, and access packs

Complete these steps in order:

1. **Create a team and two-tier resource budget**: Open **Teams & Access → Teams** (`#/teams`) and select **New Team** (or edit the default team). Fill in the team name, **Approver Contact**, and optional team resource budget caps (CPU, memory, storage, max Pods, and max spaces). KubeBerth enforces a two-tier quota check: the sum of hard quotas across all spaces in the team cannot exceed the team budget (triggering high-water alerts on the Workbench), while each space enforces Kubernetes `ResourceQuota` and `LimitRange` in its Namespace. A single account can belong to multiple teams with independent per-team roles (`lead / dev / qa / viewer`).
2. **Configure Team Skills & MCP**: There is no standalone **Skill Market** menu in the left sidebar — under **Teams & Access → Teams**, click the **AI Kit** button on the team row (e.g. `4 Skill · 1 MCP`, or expand **Details → Configure →**, route `#/teams/aikit?team=<teamId>`). Bind built-in or custom team Skills in **Skill Library**, and review the governed `/mcp` plus credential-free external MCP templates in **MCP Catalog**. See [Team AI Kit](./ai-kit.md).
3. **Create a Project Space**: Open **Spaces** (`#/spaces`) → **New Space**. Select the cluster, owning team, and environment (Development / Test / Production), set CPU, memory, storage, and Pod limits, keep the four default AI safety guardrails active, optionally bind a container registry, and save.
4. **Distribute AI Access Packs (two paths)**:
   - **Batch onboarding via invite link**: Open **Teams & Access → Members → Invite links**. Select the team, max uses, and link validity, check the non-production spaces under **Auto-issue AI Access Packs for spaces**, choose the default permission preset (**Read-only** `readonly` for inspection or **App deploy** `deploy` for development), click **Generate**, and share the copied `/#/portal?invite=kb-inv-...` link privately.
   - **Manual member creation & grant issuance**: Under **Members → Add Member**, enter the username and team role. If the member needs browser sign-in to **My Workspace** (`/#/portal`) or the management console, check **Allow Admin Console Login** and set a password of at least 6 characters (leaving it unchecked marks the account **No Login · Pack Only**). Then click **Issue grant** on the member row or go to **AI Access Grants → Issue Access Pack** (`#/teams/access`) to export the pack for an assigned space.
5. Ask the member to sign in or open the invite link to enter **My Workspace** (`/#/portal`), [download their pack, and run a read-only permission check](./ai-workflow.md).

**Verify the result** — Open the target space in **Spaces** and compare its environment, namespace, permissions, and guardrails against `get_space_context`.

**Delegate team management** — Assigning a member the **Team Admin** (`lead`) role in a team with web login enabled lets them sign in at `/#/`, create non-production spaces within their team budget, configure their team's AI Kit, manage team members and invite links, coordinate releases and test sign-offs, and submit production release or change requests. Approving production releases/changes, managing clusters or global budgets, and viewing the global **Audit Log** (`#/audit`) remain restricted to Platform Admins and Ops (`admin` / `ops`).

## 3. Set resource approval rules

Open **Clusters → Gateway & Policy Settings** on the target cluster to configure tri-color auto-approval thresholds (non-development clusters require manual approval by default):

| Rule | Example for a development cluster | Expected result |
| --- | --- | --- |
| Green storage threshold | Set threshold to `10` Gi and request `5Gi` within remaining space quota. | Provisions the PVC automatically and returns `request.claimName`. |
| Automatic HTTP approval | Enable for a healthy Service under the base domain using a simple subdomain. | Provisions `HTTPRoute` and returns `request.accessUrl`. |
| Yellow preview lease | Set default lease (e.g. 24 hours). | Temporary routes carry an expiry timestamp for periodic background cleanup (verify endpoint closure after expiry). |
| Red manual review | Storage above the threshold, TCP exposure, custom domains, or protected spaces. | Queues in **Approvals → Manual Queue** (`#/approvals`) for human review. |

Failed automatic provisioning also falls back to manual review. Check **Approvals → All Requests** for decision timelines, and inspect **Clusters** and each **Space** for actual cluster objects. See [Tri-color approvals](./tri-color-approvals.md).

## 4. Enable gateways, registries, notifications, and extensions

- **Cluster gateway components**: Configure the base domain and DNS under **Clusters → Gateway & Policy Settings**, then open **Clusters → Cluster Components** (`#/clusters/components?cluster=<clusterId>`) to deploy the embedded offline Envoy Gateway manifests (or reuse an existing Gateway API controller). Once a `GatewayClass` (such as `eg`) is detected, click **Initialize Default Gateway**, request a test route, and verify live traffic.
- **Image registries**: **For production, connect an existing image registry reachable from every cluster node** under **Platform Settings → Registries**. Built-in `local-registry` (Zot) is a **controlled internal, single-tenant trial option only** (currently AMD64-only, no auth and no HTTPS by default; do not use directly as a multi-tenant or production registry) — verify default `StorageClass`, node DNS resolution, and protocol before installing under **Clusters → Cluster Components**. After binding a registry in the target **Space**, **distinguish binding succeeded from node can pull** and verify an actual pull/start without globally disabling TLS or opening arbitrary network access.
- **Source builds**: Trigger and inspect builds at **Spaces → Select a non-production space → Workloads → Build from source**.
  - Enter an HTTPS Git repository URL (plain HTTP tarball URLs are not supported as a Kaniko build context).
  - Distinguish **Job created** from **build/push succeeded** by checking build status and Pod logs.
  - The executor runs inside the build Pod, which must be able to reach both the Git source and the target registry.
- **v0.1.0 · Repositories & bounds (entries per team, bindings per space)**: `#/pools/registries` becomes **Platform Settings → Repositories** (**Image Registries** / **Source Repositories** `?section=source`, no new menu). Stores credential-free HTTPS Git URLs only (does not authorize, host, or auto-pull); spaces store bindings independently, switching teams or clearing selection clears preset-derived fields, and deleting an entry leaves existing spaces intact. For bound registries, build targets **must stay within the space's bound registry and directory prefix**; omitting `gitRef` inherits `sourceBranch` only on the same repo (switching repos defaults to `main`). Switching to an anonymous registry, unbinding, or changing `registryUrl` clears the `registrySecret` reference (without deleting existing cluster Secrets), pull-secret sync failure returns `502` keeping the old binding, and deleting referenced registries/teams or uninstalling referenced Zot (`cleanupK8s=true`) returns `409` (ambiguous multi-cluster legacy Zot records are conservatively protected).

  ![v0.1.0 Platform Settings → Repositories (source repo sample data)](/media/console/repo14-source-repos.png)

  *Figure: v0.1.0 Platform Settings → Repositories → Source Repositories (sample data).*
- **Approval notifications**: Configure Feishu, DingTalk, or WeCom webhooks under **Approvals → Notification Channels** and click **Send Test** to verify delivery.
- **Optional extensions**: For third-party extensions, open **Platform Settings → Extensions** to subscribe to Helm repositories or upload local `.tgz` packages (do not look for built-in gateways, builds, or notifications there).

[Component ownership and extensions guide](./plugins.md)

## 5. Operate spaces (including protected production spaces)

Opening any space under **Spaces** organizes live operations into five tabs (15-kind resource management and aligned multi-service topology are part of beta.6):

- **Overview**: Displays the `Ingress/Route → Service → Workload → PVC / Secret Vault` topology (with path-focus highlighting, fullscreen zoom, and **Diagnose**). For protected production spaces, this tab also surfaces **Service checks** and **Production activity**.
- **Workloads**: Manages `Deployment`, `StatefulSet`, `DaemonSet`, `CronJob`, `Job`, Pod logs, plus `HPA` (visual scaling form) and `PDB`. Non-production spaces allow quick replica scaling and rolling restarts; all mutations in protected production spaces automatically open a reviewed preview with an audited reason.
- **Network**: Inspects external routes (`HTTPRoute`, `TCPRoute`, plus read-only legacy `Ingress`), internal `Service` backends, and `NetworkPolicy`. Remember that egress policies and `NetworkPolicy` require CNI enforcement — policy submission alone does not guarantee network isolation; see [Control scope](./control-scope.md).
- **Storage & Config**: Pre-allocates PVCs, edits `ConfigMap` keys via a visual KV form, stores write-only secrets in **Secret Vault** for `secretKeyRef` blind references (see [Secret references and log redaction](./secret-vault.md)), and inspects `ServiceAccount`, `ResourceQuota`, and `LimitRange` usage read-only.
- **Governance**: Manages **Snapshots**, **Requests**, space **Activity**, and **Guardrails & Quota** (the four default guardrails, optional Secret/ServiceAccount allowlists, egress rules, production locks, and auto-sleep). Configuration snapshots restore `Deployment`, `StatefulSet`, `Service`, and `ConfigMap` definitions only — back up databases and PVC data separately.

## 6. Issue, rotate, and revoke access {#access-grants}

Open **Teams & Access → AI Access Grants** (`#/teams/access`) to review every grant's member, target space, permissions, status, and expiry.

- **Manual issuance**: Select **Issue Access Pack**, pick a member and a space owned by their team, and choose a permission preset and expiry (`7`, `30`, or `90` days, or no expiry; default `30` days). Protected production spaces only allow Platform Admins or Ops to issue **Read-only** (`readonly`) grants.
- **Live permission updates & rotation**: Editing permission toggles updates the grant's Kubernetes `Role` in place without reissuing `kubeconfig.yaml`. Selecting **Rotate** issues a fresh 30-day pack and immediately invalidates the old credential — deliver the new pack privately and have the member [update their client](./ai-workflow.md#renew-access).
- **Revoking a single grant**: Select **Revoke** and confirm. The member's account and grants in other spaces remain intact. Check **Show revoked grants** to verify, and inspect namespace `Role`/`RoleBinding` objects if cluster cleanup reports pending items.
- **Removing from a team vs. account offboarding**: Under **Teams & Access → Members**, Team Admins can remove a multi-team member from their own team (revoking grants only in that team while preserving other teams). Global **Offboard** is reserved for Platform Admins/Ops (or single-team members); it disables sign-in and revokes all sessions and AI grants, offering **Retry cleanup** if any cluster bindings remain.

[Explore release promotion](./releases.md)
