---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 实机演示与在线体验
description: 跟着一次完整交付，体验团队 AI 授权边界、存储申请、多角色验收与生产发布审批。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-order-flow.zh.webp?v=2
---

<main id="demo-film" class="kb-experience-page">

<header class="kb-exp-hero">
  <span class="kb-exp-pill"><i></i>实机录屏 + 浏览器交互演练 · 无需先装集群</span>
  <h1>
    <span>部署交给 AI，</span>
    <span class="kb-exp-focus">谁来把关生产上线？</span>
  </h1>
  <p class="kb-experience-intro">
    跟着一次真实的订单服务演进，直观了解 KubeBerth 如何把团队 Skill &amp; MCP、受控开发沙箱、403 越权护栏与生产发布审批收进同一条闭环。
  </p>
  <nav class="kb-exp-nav" aria-label="体验模块快捷跳转">
    <a href="#film-section"><span>01</span>实机录屏 · 1:10</a>
    <a href="#walkthrough"><span>02</span>多角色上线交互演练</a>
    <a href="#console-tour"><span>03</span>新版控制台全景预览</a>
  </nav>
</header>

<div id="film-section">
  <DemoFilm locale="zh" />
</div>

<div id="walkthrough">
  <ExperienceSandbox locale="zh" mode="teamflow" />
</div>

<section id="console-tour" class="kb-exp-console-wrap">
  <div class="kb-exp-section-head">
    <span class="kb-exp-eyebrow">REAL CONSOLE UI</span>
    <h2>真实控制台全景预览</h2>
    <p>无需连接 Kubernetes 集群，直接切换查看新版控制台的 5 个核心管理界面（工作台、Skill 与 MCP、空间与拓扑、版本发布、操作审计），点击任意界面可放大查看细节。</p>
  </div>
  <ConsoleShowcase locale="zh" />
</section>

<section class="kb-exp-cta" aria-label="下一步行动">
  <div>
    <h3>准备好在自己的集群里跑通闭环了吗？</h3>
    <p>支持已有 Kubernetes 集群单二进制启动，也支持在全新 Linux 主机一键初始化 k3s + Envoy Gateway 底座。</p>
  </div>
  <div class="kb-exp-cta-actions">
    <a class="kb-exp-btn-primary" href="/guide/first-deployment">阅读首次部署指南 →</a>
    <a class="kb-exp-btn-ghost" href="/guide/ai-kit">了解团队 Skill &amp; MCP 接入包</a>
  </div>
</section>

</main>
