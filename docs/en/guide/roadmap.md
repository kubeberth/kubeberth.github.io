# Roadmap

KubeBerth is for Kubernetes teams giving AI agents a role in application delivery. The test is whether an agent can finish a task with scoped access while the team retains control of production decisions and can verify the outcome.

## Current public beta

KubeBerth is in public beta with no GA/stable release yet:

- **Published public beta** (the hosted online installer currently pins [0.1 Beta 6](./changelog.md#beta-6)): provides revocable space grants, a guarded `kubectl` proxy, resource requests via MCP and OpenAPI, task and MCP call auditing, three-stage release tracks, QA sign-off, production approval, and space configuration snapshots. See the [field test](./field-test.md) for verified coverage.
- **Beta 6**: merges standalone Production into unified **Spaces** (15-kind Kubernetes resource operations + aligned multi-service topology), adds per-team **Skill & MCP Access Packs** and `kubeberth sync` under **Teams & Access → Teams**, introduces multi-team per-team roles and two-tier team resource budgets, and expands release snapshots with a centered live rollout modal.

## What to verify in Beta 3

| Question | Evidence we look for |
| --- | --- |
| Can the agent resume after approval? | The agent checks the original request, verifies the resource and completes a real write and read. An audit outage produces clear guidance. |
| How can a ready replica still leave users stranded? | The console distinguishes workload readiness, Service backends and application checks. A changed endpoint set requires a fresh observation. |
| Did we test this version? | The sign-off check uses deployed objects, image references and readiness. Earlier evidence cannot stand in for a replaced workload. |
| Can operations recover the service? | A human reviews the objects in scope and restores their configuration. Reading the original orders checks the retained volume separately. |

The [team pilot guide](./pilot.md) preserves the historical Beta 3 isolated trial record; for the latest `v0.1.0` UI walkthrough see [Live Demo](../experience.md#demo-film), and check the [release notes](./changelog.md) for the published feature set.

## Priorities for later trials

1. **Controlled access.** Test isolated agent workspaces. Give administrators a way to review independent credentials, network reachability, Kubernetes permissions and platform policy together.
2. **Identity and evidence.** Improve the link between a member, access grant, client session and recorded result. Caller-supplied task IDs alone cannot establish who wrote a prompt.
3. **Resumable requests.** Compare how clients handle a denial, request lookup, uncertain outcomes and revoked grants. Avoid duplicate work.
4. **Delivery boundaries.** Verify artifact identity, approval evidence and recovery. Keep existing CI and GitOps tools and identify the system responsible for writes in each environment.

These are priorities without committed release dates. General-purpose pipelines, autonomous production operations and multi-agent orchestration are outside the current scope.

[Share pilot feedback](https://github.com/kubeberth/kubeberth/issues) with the version, role, redacted steps and expected and observed results. Omit access packs, raw logs and sensitive configuration.
