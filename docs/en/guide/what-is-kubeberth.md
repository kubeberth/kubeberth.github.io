# About KubeBerth

**Kubernetes access control and audit**

Developers can start a deployment with Codex or another AI agent on their own workstation. When a request passes through KubeBerth, the platform checks permissions before forwarding it to Kubernetes. The cluster runs the applications. KubeBerth governs only requests routed through it.

Take an orders service as an example. Give this connection access to test only, then let the assistant update the test application. Submit a request before making the service publicly accessible. Administrators open the audit log and use a deployment task ID to inspect existing request, approval and resource records. Requested CPU and memory are shown separately from actual usage for the project space.

The current KubeBerth beta is **v0.1.0-beta.3**. Developers can use an MCP client such as Codex, or use authorized kubectl and API access to a project space.

For operations after deployment, see [Production operations](./production.md). Team leads can request changes. Administrators and operators review and execute them.

<DemoFilm locale="en" />

## Where your applications run

Applications run in the Kubernetes clusters you connect. Each project space maps to a namespace. Teams can choose separate spaces or clusters for development, testing and production. KubeBerth provides the console and access tools; keep using your existing registry, CI and operations tools.

To get started, connect an existing development cluster or bootstrap k3s on a fresh Linux host. The [quickstart](./quickstart.md) covers both paths. See [installation on restricted networks](./china-install.md) for domestic downloads and offline preparation.

## Developers: deploy from familiar tools

An administrator sets up the team and space templates. Developers use an invitation to claim a space and access pack. Configure MCP in Cursor or Claude Code, or use the space configuration with an already configured kubectl client, to submit manifests, check application status and request resources.

Your AI assistant interprets your request and calls tools. KubeBerth provides those interfaces, checks access and records results. It does not include a language model or interpret chat instructions itself. Trusted clients load access configuration; keep credentials, configuration contents and the whole access pack out of AI context. [Follow the connection guide](./ai-workflow.md).

For example, when an application needs database storage, the developer requests capacity first. The request must fit the project’s storage quota. Requests within the automatic approval allowance can proceed; larger requests need human review. After approval, mount the volume and check that the app is ready. Public access follows the same request process without giving every developer cluster administration rights.

## Administrators: limit resources and review requests

Administrators set space quotas, restrict which secrets, service accounts and outbound connections apps can use, and review storage, public access and production requests. MCP audit records show the member associated with the grant, the tool and the result. Task labels link operations to requests and reviews. The channel and task label alone cannot identify the person or assistant that initiated a call. Unlabelled records remain separate.

Resource views group usage by team, space and owner. Actual CPU/memory samples are shown separately from configured requests; absent samples remain unknown. Requested storage capacity is not application data volume. Idle clues support human review and do not automatically delete data or reclaim resources. See the [control checklist](./control-scope.md) for permissions, limits and verification steps.

## Move from development to production, or deliver to customers

After validating an application in its development space, use release channels to promote it through test and production. Review manifest differences, complete acceptance checks and request approval before a production release. Plan database migrations and business checks separately. [Read the release guide](./releases.md).

For customer delivery, export a Helm chart and separately prepare images, destination settings, secrets and data migration. Existing GitOps pipelines can consume the chart. Make it clear which system owns writes in each environment.

## Understand the boundaries

- Access rules apply to operations routed through KubeBerth. Independent cluster credentials and external pipelines need their own access controls.
- Network restrictions require support and enforcement by your cluster’s CNI. A submitted policy does not prove that traffic is blocked.
- Applications can use the secrets mounted into them. Scope execution and secret access to the application’s trust level; log redaction also has matching limits.
- Application snapshots cover resource definitions. Test database and volume recovery separately in the target environment.

[Free online walkthrough](../experience.md) · [Install in a development environment](./quickstart.md) · [Administrator setup](./admin-handbook.md)
