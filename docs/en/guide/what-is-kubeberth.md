# Overview

**KubeBerth** is an open-source, lightweight Kubernetes deployment and governance platform purpose-built for AI-assisted engineering workflows.

## Why KubeBerth

As AI coding assistants such as Cursor, Claude Code, and Antigravity take over code generation, containerization, and deployment tasks, engineering teams face a new infrastructure boundary problem:

- **Direct `cluster-admin` access is unsafe**: Unrestricted `kubectl` credentials allow unintended cross-namespace mutations, unauthorized external exposures, uncontrolled storage provisioning, or accidental deletion of stateful resources.
- **Traditional PaaS platforms add friction**: Heavy orchestration layers and multi-step UI forms interrupt AI coding workflows and require separate operational overhead.

KubeBerth bridges this gap with a minimal governance plane that sits directly in front of standard Kubernetes clusters.

## Core Design Principles

1. **AI-Native Governance Plane**: Developers and product engineers deploy directly from their AI tools using scoped Access Packs (`kubeconfig` + OpenAPI + MCP), while every mutation is enforced by a transparent Kubernetes Guardrail Proxy.
2. **Tiered Approvals & Self-Correcting Guardrails**: Compliant Dev requests auto-approve within quota; temporary preview routes expire automatically via TTL leases; sensitive or non-Dev mutations route to human approvers in Feishu, DingTalk, or WeCom.
3. **Zero-Exposure Secret Vault**: Secrets are stored encrypted and injected via Kubernetes `secretKeyRef`. AI agents only inspect Secret names and keys — never plaintext values — and logs are automatically redacted.
4. **Native Gateway API**: Built exclusively on Kubernetes Gateway API (`GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2`), paired with Envoy Gateway.
5. **Single Binary & Open-Core Ecosystem**: Ships as one static Go binary (`CGO_ENABLED=0`) with embedded SQLite (or external PostgreSQL / MySQL) and an Apache 2.0 plugin catalog supporting both online and air-gapped `.tgz` installation.

Next: [Quickstart](./quickstart.md)
