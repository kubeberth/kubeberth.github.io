---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 实机演示与在线体验
description: 在真实 k3s 集群里体验受控 AI 部署：策略与访问设置、开发者领取空间、403 护栏拦截、密钥保险箱盲引用、三色审批、多角色上线闭环与控制台全景。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-beta3.zh.webp
---

<main id="demo-film" class="kb-experience-page">

# 部署交给 AI，谁来批准上线？

<p class="kb-experience-intro">跟着真实 k3s 集群的 Beta 3 验证流程，完整看完受控部署、护栏拦截、三环境发布与审计留痕。你可以往下体验<a href="#walkthrough">多角色上线闭环</a>，或者直接浏览<a href="#console-tour">真实控制台 5 大核心页面</a>。</p>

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
