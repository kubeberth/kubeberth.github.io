# KubeBerth

**面向 AI 编程助手的 Kubernetes 操作治理与应用交付平台**

统一管理编程智能体在 Kubernetes 中的操作权限、资源申请与应用部署。通过安全护栏、审批机制和操作审计，帮助团队掌握智能体的部署行为与资源使用情况。

**Kubernetes Governance for Coding Agents**

Manage coding agents’ permissions, resource requests and application deployments in Kubernetes from one place. Guardrails, approvals and operation audits help teams understand how agents deploy applications and use resources.

This repository contains the bilingual website, documentation and installer. The real demo records an independent k3s order-service console with manual CPU/memory quota review; it does not record Cursor/Claude Code clients or a production release.

[Production operations](https://kubeberth.github.io/en/guide/production) · [Website](https://kubeberth.github.io/) · [Demo](https://kubeberth.github.io/experience#demo-film) · [Docs](https://kubeberth.github.io/guide/what-is-kubeberth) · [Domestic installation](https://kubeberth.github.io/guide/china-install)

## Local Preview

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
