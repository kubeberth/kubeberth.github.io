---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth field test and interactive demo
description: Follow an order service from a scoped storage request by Codex through production approval, recovery and order verification.
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/orders.en.webp
---

<main id="demo-film" class="kb-experience-page">

# How Order Desk reaches production

<p class="kb-experience-intro">See which steps Codex handles and when the team takes over. You can also <a href="#walkthrough">try the approval workflow</a> without a cluster.</p>

<DemoFilm locale="en" />

<h2>Interactive browser example</h2>

<p class="kb-experience-intro">Try requesting 5 GiB and 20 GiB. Compare approval paths, then continue through deployment and release. These actions only affect the example in this browser.</p>

<div id="walkthrough">

<ExperienceSandbox locale="en" />

</div>

</main>
