---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 实机演练与在线体验
description: 看 Codex 如何申请存储并部署订单应用，团队如何审核生产变更、恢复配置并重新读回订单。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/orders.zh.webp
---

<main id="demo-film" class="kb-experience-page">

# 订单服务如何上线？

<p class="kb-experience-intro">看 Codex 申请存储、部署应用，再由团队审批上线、恢复服务。也可以直接<a href="#walkthrough">试试存储审批</a>，无需部署集群。</p>

<DemoFilm locale="zh" />

<h2>浏览器交互示例</h2>

<p class="kb-experience-intro">以下示例在浏览器中模拟。试着申请 5 GiB 和 20 GiB，对比审批路径，再继续部署与发布。所有操作只影响当前页面。</p>

<div id="walkthrough">

<ExperienceSandbox locale="zh" />

</div>

</main>
