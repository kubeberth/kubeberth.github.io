# Field test

## 0.1 Beta 2 {#beta-2}

On December 20, 2026, we tested the **v0.1.0-beta.2** candidate on macOS ARM64 with SQLite and an isolated single-node k3s v1.33.9 cluster. The [first deployment](./first-deployment.md) used Nginx. The [team pilot](./pilot.md) used Order Desk with persistent storage.

| Check | Observed result |
| --- | --- |
| First deployment | Starting with an empty database, we created a team and a space. We ran the documented commands with a member access pack. Nginx returned HTTP 200 and the audit trail showed creation of the workload and Service. |
| Agent workflow | Codex CLI requested 1 GiB over HTTPS MCP. A separate administrator reviewed the request. After approval, Codex deployed the app with the scoped sample helper. The volume was bound and one replica was ready. Creating an order returned 201 and reading it returned 200 with exactly one match. |
| Test sign-off | After a different deployment replaced the test target, sign-off for the previous version returned 409. A team lead could not record a production operator check. |
| Recovery | We simulated a Service selector mismatch in a protected trial space. A replica stayed ready but a passing observation was refused. The lead requested a restore. An operator reviewed and reapplied the Deployment and Service. Both orders were readable on the original volume. |
| Revocation | The proxy, OpenAPI and MCP rejected new operations with the revoked grant. Task and approval history remained accessible. |
| Upgrade and restore | We created a database with the published Beta 1. Six sessions, four spaces, two grants and the original request carried over to Beta 2. We rejected the request in the upgraded copy and restored the earlier backup with Beta 1. The request was pending again. |

We then installed the published macOS ARM64 binary from GitHub into a fresh user directory. The Nginx walkthrough, Codex deployment, order readback, persistence across a Pod restart and grant revocation all passed. We also ran the published Linux AMD64 binary in a container and checked initial setup, TLS and the embedded console. The other two builds were checked for file format, architecture and checksums.

**Environment.** The node initially timed out during a TLS handshake with the image registry. We pulled the matching images with Docker and imported them into the isolated cluster. Check the node architecture, availability of the images, DNS and the storage provisioner first.

**Limits.** The business transaction used loopback port forwarding and the original volume. Public application traffic, cross-cluster migration, production high availability and restoring order data from a database backup were outside this run. Review the permissions of independent credentials and external pipelines separately.

## 0.1 Beta 1 history {#beta-1}

On December 19, 2026, we exercised **v0.1.0-beta.1** with a separate database and three temporary namespaces. These are the results of one run. To try it yourself, follow [First deployment](./first-deployment.md).

For the later trial with an actual agent client, mounted storage and service recovery, see the [Order Desk results](./pilot.md#results). That trial includes development-build features.

## Environment

| Component | Configuration |
| --- | --- |
| Control plane | Linux AMD64, SQLite, loopback address |
| Cluster | Ubuntu 24.04 LTS, single-node k3s v1.37.4+k3s1 |
| Storage | local-path, WaitForFirstConsumer |
| Application | One Nginx replica and a ClusterIP Service using `nginx:1.27-alpine` |
| Identities | Administrator, operator, team lead, invited developer and a scoped development grant |

## From an empty database to an HTTP response

1. Create the first administrator. Verify that the automatically registered development cluster is connected and the project space list is empty.
2. Create a team and template, accept an invitation and claim a space. Verify the namespace, deploy access and container command restrictions with `get_space_context`.
3. A direct PVC creation attempt was blocked with a request path. A separate managed storage request reached approved status. The application did not mount a volume in this test.
4. Apply the [sample manifest](./first-deployment.md#deploy) with the kubectl configuration in the pack. Both the ClusterIP Service and local port forwarding returned HTTP 200 with the Nginx welcome page. Diagnostics showed a ready backend.
5. Confirm separate audit records for Deployment and Service creation, and a record of the blocked operation.

## Test sign-off and production review

Capture an application version from development, inspect the diff and deploy to test. Verify the test Service, record acceptance, preview production changes and submit a request. The production target returned HTTP 200 after human approval.

A team lead previewed and requested a change from one replica to two. An operator verified the preview revision and approved it. After both replicas were ready, an administrator initiated a rolling restart and scaled back to one. The check covered readiness and the HTTP response after each change, a production audit record and the final revocation status of the development grant.

## Scope {#release-boundaries}

The production target was a protected namespace on the same test cluster. This run did not cover separate production clusters, external databases, high availability, public DNS and certificates, volume data restoration or a live AI client session.

[Control scope](./control-scope.md) · [Production operations](./production.md) · [Deployment constraints](./compatibility.md)
