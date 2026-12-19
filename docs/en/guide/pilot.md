# Team pilot guide

Use an isolated cluster, an order service and a few fictional orders to see whether an agent can work with limited permissions while your team retains control of production decisions. Watch the [walkthrough in English or Chinese](../experience.md#demo-film), then run the [Order Desk sample](https://github.com/kubeberth/order-desk) in your own environment.

::: info Version notes
The public download is **v0.1.0-beta.1**. The [field test for that release](./field-test.md) covers the core workflow from development through production approval. The video also shows a development build that rechecks readiness at test sign-off, flags missing Service backends and records manual verification results. The troubleshooting table below explains how to perform the corresponding checks in Beta 1.
:::

## Agree on roles and scope {#scope}

| Participant | Responsibility | Evidence to share |
| --- | --- | --- |
| Platform administrator | Prepare the isolated cluster, team, storage policy and permissions | List of spaces and access grants, approval rules |
| Developer and agent | Check permissions, request storage, deploy the app and write and read back an order | Original request ID, task ID and read/write results |
| Tester | Independently verify the application in the test space | Version, order ID, results and any issues |
| Team lead | Review test results and request a release or restore | Acceptance decision, configuration diff and request awaiting approval |
| Operator | Review the impact, approve production changes and verify recovery | Operator identity, reason for the decision, observed configuration and service response |
| Second team | Check isolation using its own accounts and spaces | Results showing whether members can see only their own team’s data |

1. Follow the [first deployment guide](./first-deployment.md) to set up the administrator and development space with an empty test database. Use trusted HTTPS for remote access. Create separate test and simulated production spaces. Mark the latter as production and check the [production protection rules](./production.md). Keep the entire exercise isolated from real production.
2. Use a separate `orders-data` volume in each environment. Leave the development volume for the agent to request. Choose a StorageClass that supports dynamic provisioning. The sample expects a preloaded image. Follow the repository instructions to build it and import it on the node. Test and simulated production must have access to the same artifact.
3. Give the developer a deployment grant scoped to the development space. Disable command execution inside containers. Keep the access pack outside the repository and use individual accounts. Prevent the agent’s workspace from reading administrator or other cluster configurations. Restrict direct access to the Kubernetes API as needed. Operations using independent cluster credentials bypass KubeBerth.
4. Require manual approval for the pilot requests and designate a reviewer. Have a regular member of a second team check which spaces and resources they can see. If another team’s data is visible, pause the pilot and check space ownership, grants and roles. See the [administrator guide](./admin-handbook.md) for how to check who can see development templates.

## Follow an order through the release process {#run}

| Step | What to do and verify |
| --- | --- |
| 1 · Permissions | Have the agent call `get_space_context` to check the member, namespace, write permissions and restrictions on commands inside containers. Confirm the agent cannot write to production. |
| 2 · Storage | Check for duplicate requests with `list_resource_requests`, then request 1 GiB. Keep the request ID and look up the original request after approval. With delayed binding, the claim may become `Bound` only after Kubernetes schedules the workload. |
| 3 · Deployment | Run the repository’s kubectl commands with the access pack or enable the restricted tools included in the sample. Check the workload and internal Service. Create order `KB-1042` and expect HTTP 201. Read it back and expect HTTP 200 with exactly one match. |
| 4 · Audit | In **Audit Log** and **Approvals**, cross-check the task, space, grant, requester and approval record. Different members can use the same task ID. The ID alone cannot establish who wrote the prompt. |
| 5 · Test | Create a release track and require test sign-off. Check the image and review the changes for the target space. After deployment, have the tester create `QA-201` in the test space and read it back to verify both operations. The team lead then records acceptance. |
| 6 · Simulated production | The team lead requests a production release. The operator checks the environment, artifact and request before approving. Create `PR-8841` and confirm that neither the development order nor the test order is present. |
| 7 · Configuration restore | Change the release marker in development. Capture a new version, repeat acceptance testing and obtain approval for the second release. Create `PR-8842`. The team lead previews the pre-release configuration snapshot and requests a restore. The operator reviews the reason and affected objects, then executes the restore. |
| 8 · Verification | Confirm the previous release marker is back, the original PVC is still mounted and both production orders are readable. Check the running instance, the Service backends and the actual user endpoint separately. Port forwarding tests only the selected instance. |

Prefer an image pinned by digest that the cluster can pull from a registry. The locally preloaded tag in this exercise is suitable only for the isolated pilot. Configuration snapshots exclude order data. If the database changes, verify database backup and recovery separately. A restore can succeed for some objects and fail for others. Check each object before deciding whether to retry.

## Troubleshooting {#exceptions}

| Symptom | Checks in Beta 1 | Checks in the development build shown in the video |
| --- | --- | --- |
| The application fails to start | Pause sign-off. Check the image source, node architecture, pull policy and events. Correct the problem and redeploy. | The platform rechecks workload readiness and supported Services. It blocks sign-off if a target was replaced or is not ready. |
| Replicas are ready but service requests fail | Check the Service selector, ready backends, ports and actual user endpoint. | The platform flags missing ready backends. After testing the endpoint, an administrator or operator can record the result. A pass requires at least one ready backend. |
| An action times out | Check the original request, audit log and live cluster state to determine whether the action ran. | MCP tools that make changes record a start event first. If the outcome is missing, the platform prompts you to check the original record before proceeding. |

## Pilot results {#results}

On December 20, 2026, the team ran an isolated pilot on single-node k3s with SQLite and local storage. Codex CLI requested storage through KubeBerth MCP. After an administrator approved the request, Codex used the three tools included in the sample to deploy the service and verify reads and writes. An image reference prevented the first test deployment from starting. After the team switched to the development build, the readiness check at sign-off returned HTTP 409. The team corrected the reference, redeployed, verified the application and completed two rounds of production approval.

In the isolated production simulation, the team set a Service selector that did not match the Pod. The workload still had one ready replica, but the Service had zero ready backends. The restore preview listed one Deployment and one Service. After the restore, both orders were readable on the original volume. The video uses redacted console state, tool calls and read/write results, with waiting periods shortened.

Codex ran the actual task. The team tracked Claude Code connectivity checks separately from model execution and has yet to complete the same task with that client. The pilot did not cover public application traffic, high availability, cross-cluster storage migration or database disaster recovery.

## Close out and review the pilot {#exit}

- Record the time from issuing access to the first successful readback, time spent waiting for approval, number of manual interventions, issues and recovery time. Keep redacted requests, version identifiers and verification results. Avoid copying full logs or access packs.
- Stop port forwarding and temporary tools. Revoke the grants and use the original client to confirm that new requests are denied. Check for running tasks and open connections. Once the team agrees on what to retain, the administrator can remove the spaces, volumes and test backups dedicated to this pilot.
- Pause any expansion if you find unauthorized access, gaps that prevent you from reconstructing events, inconsistent orders or an unclear restore scope. Evaluate the next group of applications only after the pilot team completes and reviews these steps.

[Architecture and trust boundaries](./architecture.md) · [Production operations](./production.md) · [Product roadmap](./roadmap.md)
