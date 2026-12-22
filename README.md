# KubeBerth

**面向 AI Agent 的 Kubernetes 管控与应用交付平台**

本站包含中英文文档、安装脚本和双语演示。[订单演练](https://kubeberth.github.io/experience#demo-film)展示 Codex 申请存储、团队审批上线及运维恢复服务的过程。[团队试点手册](https://kubeberth.github.io/guide/pilot)说明了如何使用 0.1 Beta 3 复现实验及其验证范围。

**Kubernetes governance and application delivery for AI agents**

This repository hosts the bilingual KubeBerth website, guides and installer. The [narrated field test](https://kubeberth.github.io/en/experience#demo-film) replays scoped agent calls and human decisions in an isolated k3s environment. See the [pilot guide](https://kubeberth.github.io/en/guide/pilot) for the Beta 3 workflow and test coverage.

[Website](https://kubeberth.github.io/) · [Order Desk example](https://github.com/kubeberth/order-desk) · [Architecture](https://kubeberth.github.io/en/guide/architecture) · [Roadmap](https://kubeberth.github.io/en/guide/roadmap) · [Installation in China](https://kubeberth.github.io/guide/china-install)

## Local Preview

```bash
npm ci
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
