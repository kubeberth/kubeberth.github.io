---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth 实机演示与在线体验
description: 在真实 k3s 集群里体验受控 AI 部署：策略与访问设置、开发者领取空间、403 护栏拦截、密钥保险箱盲引用、三色审批、版本发布与安全配置恢复。
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-beta3.zh.webp
---

<main id="demo-film" class="kb-experience-page">

# 部署交给 AI，谁来批准上线？

<p class="kb-experience-intro">跟着真实 k3s 集群的 Beta 3 验证流程，完整看完受控部署、护栏拦截、三环境发布与安全恢复。你可以先<a href="/#demo">在线试一遍护栏拦截</a>，也可以直接<a href="#walkthrough">体验故障恢复</a>。</p>

<DemoFilm locale="zh" />

<div id="walkthrough">

<ExperienceSandbox locale="zh" mode="recovery" />

</div>

</main>
