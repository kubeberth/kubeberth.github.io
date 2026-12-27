# About KubeBerth

**Cloud-native delivery and governance built around roles and project spaces — combining governed Kubernetes sandboxes, on-demand local AI toolchains, and reviewable production approvals in one loop.**

KubeBerth unites **team standards (Skill Library) + toolchains (MCP Catalog) + governed Kubernetes sandboxes + immutable staged releases + white-box Helm delivery** in one loop. Developers build and verify inside authorized project spaces (each mapped to a Kubernetes Namespace) using Cursor, Claude Code, Codex, or Antigravity; when requests pass through KubeBerth, the platform checks permissions, quotas, and guardrails before forwarding them to Kubernetes and recording audit trails. KubeBerth governs only requests routed through it.

For a multi-service team, admins or team leads create project spaces, configure hard team budgets and default Skills/MCPs, and distribute scoped Access Packs via invite links or direct grants. Storage and public routes follow tri-color approvals; once validated, immutable configuration snapshots promote across test QA and production approval with live rollout tracking and configuration rollback.

::: info Current public beta
KubeBerth is in public beta with no GA release yet. The hosted online installer currently pins **v0.1.0-beta.6**; **beta.6** unifies navigation around real operations: **Clusters** consolidates Usage & Quotas, Storage, Routes, and Cluster Components (with Available Components and Default Gateway separated), **Platform Settings** houses Registries and minimalist **Extensions** (Installed / Discover), **Approvals** owns notification channels, and **Teams & Access** provides per-team Skill/MCP Access Packs (`kubeberth sync`). Check the version badge in the console sidebar or run `kubeberth version` to confirm your build.
:::

![Platform Admin Workbench (beta.6 UI with sample data)](/media/console/en/overview.webp)

*Figure: Platform Admin Workbench view (beta.6 UI with sample data).*

For operations after deployment, see [Administrator setup](./admin-handbook.md) and [Production operations](./production.md) for topology inspection, space resource operations, and reviewed production changes.

<DemoFilm locale="en" />

## Where your applications run

Applications run in the Kubernetes clusters you connect. Each project space maps to a namespace. Teams can choose separate spaces or clusters for development, testing and production. KubeBerth provides the console and access tools; keep using your existing registry, CI and operations tools.

To get started, connect an existing development cluster or bootstrap k3s on a fresh Linux host. The [quickstart](./quickstart.md) covers both paths. See [installation on restricted networks](./china-install.md) for domestic downloads and offline preparation.

## Collaborating by role: Members, Team Leads, and Platform Admins

- **Team Members (read-only view + on-demand local AI tools)**: Signing in to **My Workspace** (`#/portal`) shows assigned project spaces first, with on-demand service status and Pod logs plus read-only current and historical versions — no admin console controls. When granted space access, members can optionally claim a local AI Access Pack to run MCP or governed `kubectl` from Cursor, Claude Code, Codex, or Antigravity.
- **Team Leads (organize testing & submit requests)**: Manage team spaces and Team AI Kits (Skills/MCP), coordinate test verification, and submit production release requests. Leads can approve non-production storage and route requests in their team, and cannot self-approve production releases.
- **Platform Admins & Ops (cluster resources & production sign-off)**: Manage **Clusters** (Usage & Quotas, Storage, Routes, and Cluster Components), **Platform Settings** (Registries and Extensions), **Approvals** (production releases, reviewed changes, and notification channels), and **Audit Log**. Approving a production release dispatches the rollout; confirm readiness in Releases or Spaces before treating it as live.

Your AI assistant interprets your request and calls local tools. KubeBerth provides governed interfaces, enforces permissions, and records results. This version does not include a browser-based AI IDE or model token usage metering. Trusted clients load access configuration; keep credentials, configuration contents, and the whole access pack out of AI context. [Follow the connection guide](./ai-workflow.md).

For example, when an application needs database storage, the developer requests capacity first. The request must fit the project’s storage quota. Requests within the automatic approval allowance can proceed; larger requests need human review. After approval, mount the volume and check that the app is ready. Public access follows the same request process without giving every developer cluster administration rights.

## Administrators: limit resources and review requests

Administrators set space quotas, restrict which secrets, service accounts and outbound connections apps can use, and review storage, public access and production requests. MCP audit records show the member associated with the grant, the tool and the result. Task labels link operations to requests and reviews. The channel and task label alone cannot identify the person or assistant that initiated a call. Unlabelled records remain separate.

**Clusters → Usage & Quotas** groups usage by team, space and owner. Actual CPU/memory samples are shown separately from configured requests; absent samples remain unknown. Requested storage capacity is not application data volume. Idle clues support human review and do not automatically delete data or reclaim resources. See the [control checklist](./control-scope.md) for permissions, limits and verification steps.

## Move from development to production, or deliver to customers

After validating an application in its development space, use release channels to promote it through test and production. Review manifest differences, complete acceptance checks and request approval before a production release. Plan database migrations and business checks separately. [Read the release guide](./releases.md).

For customer delivery, export a Helm chart and separately prepare images, destination settings, secrets and data migration. Existing GitOps pipelines can consume the chart. Make it clear which system owns writes in each environment.

## Understand the boundaries

- **Governs platform-routed traffic only**: Access rules apply to operations routed through KubeBerth (`/k8s-proxy`, `/openapi/v1`, `/mcp`, and the console). Independent cluster credentials, external pipelines, and external cataloged MCP servers enforce their own access controls; KubeBerth does not guarantee absolute isolation across external credentials.
- **Network restrictions depend on CNI enforcement**: Project spaces use Kubernetes Namespaces and RBAC, while optional egress rules (`NetworkPolicy`) require support and enforcement by your cluster's CNI. A submitted policy alone does not prove that traffic is blocked.
- **Blind references still mount credentials at runtime**: Running containers can use the secrets mounted into them. Scope container `exec` and secret access to the application's trust level; log redaction covers exact matches of collectable Secret values only.
- **Configuration rollback is not a full system rollback**: Release rollbacks and space snapshots reapply managed Kubernetes resource definitions only. They do not roll back application databases or PVC volume data, restore Secret plaintext, or automatically delete resources created later, and multi-object updates are not atomic. Verify database backups and migration reversal plans separately in the target environment.

[Free online walkthrough](../experience.md) · [Install in a development environment](./quickstart.md) · [Administrator setup](./admin-handbook.md)
