# About KubeBerth

KubeBerth is an open source platform for Kubernetes delivery and governance. Developers deploy from an AI assistant. Administrators set permissions, quotas and approval policies. Once tested, an app can go through production review or ship to a customer as a Helm chart.

**v1.1.0-rc.1 is published as a release candidate; v1.0.2 remains the latest stable release.** The additions below require the candidate; installing stable `latest` does not provide them.

## What the candidate adds

- **Workload boundaries**: restrict Secret references, service accounts, automatic credential mounting and egress by space. These checks cover the controlled access path; verify network enforcement with your CNI.
- **Tasks and evidence**: explicitly associate controlled operations, requests, reviews and builds with a task. Check stored records rather than inferring causality from nearby timestamps.
- **Resource usage**: separate actual CPU/memory samples from configured requests. Review PVC requested capacity and idle clues by team, space and responsible owner. Missing samples stay unknown; requested capacity is not application data volume.
- **Repeated and concurrent operations**: deduplicate requests and coordinate approvals and allocation. PostgreSQL/MySQL isolated dual-Store regressions passed three runs each; this is bounded evidence, not full-platform concurrency or HA assurance.

[Control scope and tested boundaries](./control-scope.md) · [Installation on restricted networks](./china-install.md) · [Stable or candidate installation](./quickstart.md)

## Try a common decision

A developer needs a 20 GiB volume for PostgreSQL. The team needs to know who requested it, who approved it and which volume the app uses.

1. An administrator configures a [development space template](./admin-handbook.md) with the storage guardrail on and a 10 GiB automatic approval limit per request.
2. The developer [connects an AI agent](./ai-workflow.md). It can deploy manifests with scoped `kubectl`. Direct volume creation returns a [403 with instructions](./guardrail-proxy.md).
3. The agent submits a request through MCP or OpenAPI and reports the pending status and reviewer. The reviewer checks the purpose, size and quota before approving or rejecting the request.
4. After approval, the agent reads the claim name, mounts the volume and checks Pod readiness. The administrator can inspect the request record, proxy audit and space resources.

[Simulate a review](/en/#demo) · [Read the approval rules](./tri-color-approvals.md)

## Keep your existing tools

| Workflow | How KubeBerth fits |
| --- | --- |
| kubectl and manifests | Use a space-specific kubeconfig with your manifests. Request managed resources separately. |
| CI and a registry | Keep building and pushing images. Configure the registry for your space. [Add a plugin](./plugins.md) if you need in-cluster builds. |
| GitOps | Test the app in a development space and hand the exported Helm chart to your pipeline. Assign one system to manage writes in each environment. |
| Offline delivery | [Export a Helm chart](./releases.md). Prepare images, target settings, secrets and a data migration plan separately. |

## Know the limits

- Guardrails cover operations routed through KubeBerth. Direct cluster credentials and external pipelines need their own access policies.
- Apps can use the secrets they mount. Scope execution rights and [secret access](./secret-vault.md) to workloads you trust.
- Promotions and snapshot rollbacks operate on app resources. Plan database migrations, volume recovery and disaster recovery separately.
- Optional k3s bootstrap helps you try a fresh host. Keep your existing cluster maintenance, upgrade, monitoring and alerting tools.

[Administrator quickstart](./quickstart.md) · [Connect your agent](./ai-workflow.md) · [Architecture](./architecture.md)
