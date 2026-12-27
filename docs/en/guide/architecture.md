# Architecture

One Go binary serves the console, guardrail proxy, OpenAPI and MCP. KubeBerth stores platform data in SQLite by default and also supports PostgreSQL and MySQL. Applications run in the target Kubernetes cluster.

[![Three paths for scoped deployments, resource requests and production changes](/media/architecture.en.svg)](/media/architecture.en.svg)

[Open full-size diagram](/media/architecture.en.svg) · [Run a team pilot](./pilot.md)

**Trust boundary**  KubeBerth checks the grant, member, space and operation. A task label correlates events without proving who wrote a prompt. Isolate independent credentials from the agent workspace and control other access paths at the network and cluster. If the platform is unavailable, pause governed operations. Reconcile outstanding requests before resuming.

## How requests reach the cluster

| Caller | KubeBerth | Cluster result |
| --- | --- | --- |
| Agent using kubectl | Check identity, permissions and guardrails | Run workloads in the assigned space |
| Agent using MCP or OpenAPI | Evaluate risk and request review when needed | Provision approved storage or routes |
| Administrator using the console | Review changes and approve production | Apply manifests to the target space |

**Deploying workloads.** The access pack points kubectl at the proxy. It checks authorization, production lock and guardrails, then forwards the operation under the assigned identity. Kubernetes evaluates the Role and RoleBinding for that identity. See [Guardrails](./guardrail-proxy.md).

**Requesting resources.** Agents use MCP or OpenAPI to request resources such as storage and routes. KubeBerth applies the approval policy and returns a request and reviewer when manual review is needed. After approval, the agent uses the claim name or access URL and checks application status. See [Approvals](./tri-color-approvals.md).

## Console modules and role boundaries

| Module / object | Responsibility |
| --- | --- |
| Clusters | Cluster connectivity and environment, **Usage & Quotas**, Storage, Routes, **Cluster Components** (Available Components and Default Gateway separated), and auto-approval policies |
| Platform Settings | **Registries** (container registry configuration) and minimalist **Extensions** (Installed / Discover tabs; sources, offline `.tgz`, and non-notification integrations under More) |
| Approvals | Pending queue, request history, and **Notification Channels** (`#/approvals?tab=notifiers`); Team Leads can approve non-prod storage/routes in their team, while Platform Admins/Ops approve production releases and changes |
| Teams & Access | Member assignments & per-team roles, team budgets, reviewers, and Team AI Kit (Skills/MCP) |
| Project Spaces | Namespace in a cluster, service status and on-demand Pod logs, Kaniko source builds, quotas, guardrails, secrets, production lock, and release entry |
| My Workspace | Member-facing read-only and self-service view: assigned spaces, on-demand logs, and release history first; local AI Access Pack available on demand when granted |

## What moves between environments

Capture workloads and related manifests from development as a release. Override replicas, resource limits, registry, hostnames and secret references in test or production. Check image digests and target secrets before promotion; configuration rollback reapplies managed resource definitions only and does not roll back database or PVC data. See [Releases and rollback scope](./releases.md).

Install cluster gateway or registry components on demand under **Clusters → Cluster Components**, and manage platform extensions under **Platform Settings → Extensions** (see [Extensions & cluster components](./plugins.md)). These components may add workloads to your cluster.
