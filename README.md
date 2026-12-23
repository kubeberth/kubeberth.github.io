# KubeBerth

**面向 AI Agent 的 Kubernetes 管控与应用交付平台**

本站包含中英文文档、安装脚本和双语演示。[部署演示](https://kubeberth.github.io/experience#demo-film)用真实 Codex 命令输出与控制台录屏，展示开发授权、20Gi 存储人工审批和生产上线审批。Nginx 模拟订单服务，三个环境位于同一个隔离 k3s 集群。见[录制环境与验证范围](https://kubeberth.github.io/guide/field-test#demo-recording)。

**Kubernetes governance and application delivery for AI agents**

This repository hosts the bilingual website, guides and installer. The [deployment film](https://kubeberth.github.io/en/experience#demo-film) combines real Codex command output and console recordings of development access, a 20Gi storage review and production approval. Nginx simulates an order service across three spaces on one isolated k3s cluster. See the [recording environment and scope](https://kubeberth.github.io/en/guide/field-test#demo-recording).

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
