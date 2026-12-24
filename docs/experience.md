---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 实机演示与在线体验
description: 跟着一次部署，了解开发授权、存储申请与生产发布审批。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-order-flow.zh.webp?v=2
---

<main id="demo-film" class="kb-experience-page">

# 部署交给 AI，谁来批准上线？

<p class="kb-experience-intro">从开发部署到生产发布，看看授权边界如何生效、管理员怎样处理存储申请和上线审批。片后可体验<a href="#walkthrough">多角色上线流程</a>，或放大查看<a href="#console-tour">控制台页面</a>。</p>

<DemoFilm locale="zh" />

<div id="walkthrough">

<ExperienceSandbox locale="zh" mode="teamflow" />

</div>

<section id="console-tour">
  <div class="kb-exp-section-head">
    <h2>真实控制台全景预览</h2>
    <p>无需先装集群，直接切换查看来自 k3s 实机的 5 个核心管理页面。</p>
  </div>
  <ConsoleShowcase locale="zh" />
</section>

</main>
