---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 演示与在线体验
description: 跟着订单服务示例，体验仓库连接、空间预算、成员工作空间、生产人工审批与审计拦截。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-v0.1.0.zh.poster.webp?v=1
---

<main id="demo-film" class="kb-experience-page">

<header class="kb-exp-hero">
  <span class="kb-exp-pill"><i></i>v0.1.0 · 示例数据 · 自带字幕</span>
  <h1>
    <span>部署交给 AI，</span>
    <span class="kb-exp-focus">谁来把关生产上线？</span>
  </h1>
  <p class="kb-experience-intro">
    通过订单服务的隔离示例，快速看清 KubeBerth v0.1.0 如何串联仓库连接、空间预算、成员工作空间与技能、生产人工审批及越权审计。
  </p>
  <nav class="kb-exp-nav" aria-label="体验模块快捷跳转">
    <a href="#film-section"><span>01</span>演示视频 · 0:41</a>
    <a href="#walkthrough"><span>02</span>多角色上线交互演练</a>
    <a href="#console-tour"><span>03</span>历史界面存档</a>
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
    <span class="kb-exp-eyebrow">历史截图 · 早期测试版</span>
    <h2>历史界面存档</h2>
    <p>以下为早期测试版与示例数据的历史截图，仅供历史参考，不代表当前界面；当前版本请以页首 v0.1.0 演示视频为准。</p>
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
