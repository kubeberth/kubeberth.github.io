# Field test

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
