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

## Where administrators configure rules

| Object | Responsibility |
| --- | --- |
| Cluster | Environment, storage, gateway settings and automatic approval conditions |
| Team | Members, team quotas, reviewers and space templates |
| Project space | Namespace in a cluster, quotas, guardrails, secrets and production lock |
| Access grant | Allowed operations for a member, individually revocable |
| Release track | Development, test and production spaces, versions, overrides and production review |

## What moves between environments

Capture workloads and related manifests from development as a release. Override replicas, resource limits, registry, hostnames and secret references in test or production. Check image digests and target secrets before promotion. Move persistent data separately. See [Releases and rollback scope](./releases.md).

[Optional plugins](./plugins.md) provide gateways, registries and source builds. These components may add workloads to your cluster.
