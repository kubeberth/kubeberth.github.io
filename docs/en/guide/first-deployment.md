# First deployment

**Deploy a sample application in a development space.** Start Nginx with access limited to that space, open the welcome page on your computer, then check the deployment records in the console. You can complete the example without a public endpoint, a persistent volume or a production cluster.

| What you already have | Where to start |
| --- | --- |
| A development cluster or a fresh Linux host | [1 · Install KubeBerth](#install) |
| An administrator account with console access | [2 · Set up a development environment](#team) |
| A team invitation link | [3 · Claim a space](#claim) |
| A development access pack | [4 · Verify your permissions](#verify) |

## 1. Set up a development cluster as an administrator {#install}

Follow the [installation instructions](./quickstart.md#install) for KubeBerth **v0.1.0-beta.3**. Run `kubeberth version` to confirm the version, then choose the path that matches your setup.

- **Existing development cluster** — Check that your current Kubernetes context points to the development cluster. Follow [step 2A](./quickstart.md#existing) to start `kubeberth serve`. KubeBerth registers the first cluster automatically as `host-cluster`.
- **Fresh Linux host** — Follow [step 2B](./quickstart.md#empty-host) to preview the components that `init-cluster` will install. Review the preview before removing `--dry-run` and running the command again. If you already have a cluster, use step 2A.

Open the console on a network with restricted access. The default local address is [127.0.0.1:8080](http://127.0.0.1:8080). If the database is new, follow the prompts to create the first platform administrator. If the console on a remote host listens only on the loopback interface, connect through an SSH tunnel first. Before inviting remote teammates, set up [an HTTPS address your team can reach](./quickstart.md#team-deployment-and-maintenance) and check `--public-url`.

**Check your setup** — Run `kubeberth doctor` as shown in the steps for your setup. Both the database and the Kubernetes API should show `[ OK ]`. In **Clusters**, check that the target cluster shows `connected` and its environment is `dev`. If the cluster is missing, select **Connect Cluster**.

## 2. Set up a development environment as an administrator {#team}

Open **Teams & Access** and work through these three steps. You can reuse an existing team or template if it meets your needs.

1. Open **Teams & Approvers → New Team**, enter the team name, approver and contact details, and select **Save**. To designate a team lead, follow the [administrator guide](./admin-handbook.md).
2. Open **Space Templates → New Space Template**, choose the development cluster and set **Token Preset** to **Controlled Deploy (No Exec / Raw Secrets)**. Leave at least 100m CPU, 64Mi of memory and one Pod available for the example. Select **Create**.
3. Open **Team invites → Generate Team Invite**, confirm the team, select **DEV** and review **Max Uses** and **Valid Days**. Select **Create**, then **Copy Portal Link** in the invitation list. Share the link privately with the intended member.

**Check the result** — The template form has no team selector. Templates created by a platform administrator are available to all teams by default. In a separate browser profile or private window, open the invitation as a member of the intended team and join. In **My development environments**, confirm the team name and look for the template under **Request a development environment**. To check visibility for another team, use a member account for that team. If the template is missing, check the template, target cluster and per-member limit. See the [administrator guide](./admin-handbook.md).

## 3. Claim a space as a team member {#claim}

On your first visit, open the invitation, check the team and role, enter your username and select **Join Team Now**. If you already joined, go straight to **My development environments**. Choose a template, fill in **Application name** and select **Request a development environment**. Select **Download Pack (.zip)** and extract the archive outside your project directory, in a private folder that only you can read. For MCP, select **Copy MCP config (sensitive)** and paste the configuration only into a trusted local client. If you use a private CA, [configure trust separately](./compatibility.md#in-development) in that client.

**Check the result** — The access card should show your space and namespace, and the extracted folder should contain `kubeconfig.yaml`. Choose either the portal or the CLI to claim your space. Each additional request creates another space. Keep the configuration files out of your repository and never send them to an assistant. See the [client setup guide](./ai-workflow.md).

## 4. Verify your permissions before deploying {#verify}

If you’ve configured MCP, ask your coding assistant to perform this read-only check.

> Call only get_space_context. List the member, cluster, space, namespace, allowed operations and write restrictions. Do not modify resources or print the access configuration.

Check that the member, space and namespace match the access card. Check `permissions.allowWrite` and `permissions.allowPortForward`. If `directWritesRestricted` is true, the space is asleep or the target is a production space, stop and check with your administrator. A development cluster can also host production spaces.

The commands below use the kubectl configuration from your access pack. Install kubectl and open a terminal in the folder where you extracted the pack. Keep the `--kubeconfig` argument in every command so kubectl uses the permissions from the pack instead of another cluster configuration on your computer.

```bash
kubectl --kubeconfig ./kubeconfig.yaml config view --minify -o jsonpath='{..namespace}{"\n"}'
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

**Check the result** — The namespace should match the one on your access card, and you should be able to list Pods. The message `No resources found` is normal in an empty space. If you’re working without MCP, ask your administrator to confirm that your grant allows deployment and port forwarding before continuing.

## 5. Deploy your first application {#deploy}

Before deploying, ask the cluster operator to confirm that the node can start a container and pull the example image. A node can report Ready while the container runtime is still waiting for an image. This Nginx walkthrough needs no volume. For the [Order Desk pilot](./pilot.md), verify the storage provisioner separately.

Run the following commands in the same terminal, or ask an assistant with access to a restricted kubectl tool to run them. MCP can currently inspect the environment, diagnose problems and request resources. Creating the two objects below requires kubectl.

Use a fresh development space and make sure the cluster can pull the image. If either object name is already in use, switch to an empty space.

```bash
kubectl --kubeconfig ./kubeconfig.yaml create -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kb-hello
spec:
  replicas: 1
  selector:
    matchLabels: {app: kb-hello}
  template:
    metadata:
      labels: {app: kb-hello}
    spec:
      automountServiceAccountToken: false
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          resources:
            requests: {cpu: 25m, memory: 32Mi}
            limits: {cpu: 100m, memory: 64Mi}
          readinessProbe:
            httpGet: {path: /, port: 80}
---
apiVersion: v1
kind: Service
metadata:
  name: kb-hello
spec:
  type: ClusterIP
  selector: {app: kb-hello}
  ports:
    - port: 80
      targetPort: 80
YAML
kubectl --kubeconfig ./kubeconfig.yaml get pods -l app=kb-hello
kubectl --kubeconfig ./kubeconfig.yaml get service kb-hello
```

**Check the result** — The Pod’s `READY` column should reach `1/1`, and the Service type should be `ClusterIP`. The first image pull can take a while. Repeat only the last two queries to check progress. If just one object was created, inspect the resources in the space and create only the missing object.

## 6. Open the application and check the audit log {#check}

Start port forwarding in the same terminal and leave it running.

```bash
kubectl --kubeconfig ./kubeconfig.yaml port-forward --address 127.0.0.1 service/kb-hello 18080:80
```

Open the [sample application on your computer](http://127.0.0.1:18080) or run `curl --fail -I http://127.0.0.1:18080/` in a second terminal. Ask an administrator to open **Audit Log**, filter by space and find the two records for creating the Deployment and the Service. If you checked permissions through MCP, look for the `get_space_context` call as well. The MCP source identifies the channel. The member comes from the access grant.

**Check the result** — You should see the Nginx welcome page or an HTTP 200 response. The administrator should be able to verify which member created each resource and the result of each operation.

Press `Ctrl+C` to stop local port forwarding. The application stays in the development space. When you no longer need it, return to the folder where you extracted the pack. Confirm the namespace and verify that both objects belong to this example before deleting them.

```bash
kubectl --kubeconfig ./kubeconfig.yaml delete service/kb-hello deployment/kb-hello
```

## Troubleshooting {#troubleshoot}

| What you see | What to do next |
| --- | --- |
| A member can’t reach the console or sees a certificate error | From the member’s computer, check the HTTPS URL, the certificate and the server address in the access pack. Correct the configuration and reissue the pack. |
| HTTP 403 or a write restriction | Read the reason for the denial and check the template and space. If you’re prompted to request storage or a route, follow the [request and approval process](./guardrail-proxy.md). After approval, verify the result before continuing. |
| `ImagePullBackOff` | Open the target space in **Spaces** and select **Diagnose** to review **Warning events**. Use an image that your team has approved and the cluster can pull. |
| The Pod is ready but the application is unreachable | Use `diagnose_space` to check the number of ready Service backends (`readyCount`). Verify labels, ports and port-forwarding permissions. Check whether another process is using the local port. |

When you need to share access, [configure a gateway](./plugins.md). When ready to release, send the development space, image version and verification results to a team lead, administrator or operator. They can create a version in **Releases** and [coordinate testing and production approval](./releases.md). On-call staff can use the [production operations guide](./production.md).
