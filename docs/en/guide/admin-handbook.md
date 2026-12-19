# Administrator guide

Already connected your cluster? [Set up a team and test an application](./first-deployment.md#team).

Help your first teammate claim a development space and verify its permissions. Complete the [quickstart](./quickstart.md) first, then configure storage, gateways and registries as needed.

## 1. Verify the cluster and platform URL

Open **Clusters** and check that the target cluster is connected and marked `dev`. The automatically registered `host-cluster` defaults to `dev`. For a test or production cluster, use **Connect Cluster** and select its actual environment. To install on a new host, choose **Bootstrap New Cluster**.

A development cluster can also host production targets. Check the target space and workload in **[Production](./production.md)** before making changes.

Have a teammate open the console URL from their own computer. If only the server can reach it, adjust the listener, HTTPS and `--public-url` before issuing access packs.

## 2. Invite your first teammate

Open **Teams & Access** and complete these steps.

1. **Teams & Approvers → New Team**. Set quotas, an approver and contact information. Pending resource requests include those contact details.
2. **Space Templates → New Space Template**. Select a development cluster, set CPU, memory and storage limits, choose a lifetime and limit the number of spaces per member. Keep the required guardrails. Choose **Read-Only Inspector** (`readonly`) for inspection or **Controlled Deploy (No Exec / Raw Secrets)** (`deploy`) for application deployment. Optionally select a registry and sleep schedule.
3. **Team invites → Generate Team Invite**. Select the team, role (**DEV**, **PM** or **QA**), maximum uses and validity period. Use **Copy Portal Link** and share it privately with the member.
4. Ask the member to [claim a space and verify access](./ai-workflow.md) through **Employee Portal** (`/#/portal`) or `kubeberth login`.

**Verify the result** · Open **Spaces** and compare the environment, namespace, permissions and guardrails with the member’s `get_space_context` output. If the member sees no templates, check that a template exists and is visible to their team.

## 3. Set resource approval rules

Open **Clusters → Gateway & Policy Settings**. The examples below keep manual approval enabled for non-development clusters.

| Rule | Example for a development cluster | Expected result |
| --- | --- | --- |
| Green storage threshold | Set the threshold to `10` Gi and request `5Gi` with enough space quota. | Successful provisioning returns `request.claimName`. |
| Automatic HTTP approval | Enable the rule for a healthy Service under the base domain. | Successful routing returns `request.accessUrl`. |
| Yellow preview | Set the default lease to 24 hours. | Temporary routes expire and a background task cleans them up. |
| Red manual review | Request storage above the threshold, expose TCP or request resources outside Dev. | An administrator reviews the reason in **Approvals → Manual Queue**. |

Failed automatic provisioning can also send a request to manual review. Check **Approvals → All Requests** for results and the **Storage Ledger** and **Gateway API Routes** tabs in **Resources & Gateway** for actual volumes and routes. See [approval rules](./tri-color-approvals.md).

## 4. Enable optional services

- **External access**. Set the base domain under **Clusters → Gateway & Policy Settings** and configure DNS. In **Plugins**, select the target cluster and expand **Raw detection results** to find a `GatewayClass` such as `eg`. Verify controller readiness separately. Expand **View and select gateway adapter** and click **Activate Gateway** for the desired adapter. Check the HTTP port and click **Bootstrap Default Gateway**. Refresh, check `Gateway` in **Raw detection results** and test the URL after requesting a route.
- **Image registry**. Connect an existing registry under **Resources & Gateway → Registries → Add Registry**. To deploy Zot, install `local-registry` from **Plugins → Plugin Marketplace** or use **Plugins → Import .tgz**. Bind the registry in the template or **Spaces → Guardrails & Quota**. Verify `defaultRegistry` in `get_space_context`. Source builds also need an available builder.
- **Notifications**. Configure Feishu, DingTalk or WeCom under **Approvals → Notification Channels** and select **Send Test** to verify delivery.

[Install plugins and import offline packages](./plugins.md)

## 5. Maintain existing spaces

- In **Guardrails & Quota**, review the rules for direct storage creation, external exposure, `hostPath` mounts and deleting stateful resources.
- Configure optional Secret / ServiceAccount allowlists and automount restrictions per space. Use listed and unlisted names to check allowed and denied workloads. Before enabling egress restrictions, review DNS and application dependencies; test actual connectivity afterward. See [control scope](./control-scope.md).
- Enter sensitive values in **Secret Vault** and reference them in workloads with `secretKeyRef`. See [secret references and log redaction](./secret-vault.md).
- Capture a configuration snapshot before making changes. Back up databases and persistent volume data separately because configuration rollback only restores configuration. In a development space, use **Production Lock** to restrict writes or **Sleep Mode** to free idle compute resources.

[Explore release promotion](./releases.md)
