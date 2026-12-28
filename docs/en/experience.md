---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth Demo & Interactive Walkthrough
description: Follow an order service example across repository links, space budgets, member workspaces, human production approval, and audit blocks.
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-v0.1.0.en.poster.webp?v=1
---

<main id="demo-film" class="kb-experience-page">

<header class="kb-exp-hero">
  <span class="kb-exp-pill"><i></i>v0.1.0 · Sample data · Burned-in captions</span>
  <h1>
    <span>AI deploys to dev.</span>
    <span class="kb-exp-focus">Who governs production?</span>
  </h1>
  <p class="kb-experience-intro">
    Follow an isolated order service walkthrough to see how KubeBerth v0.1.0 connects repositories, space budgets, member workspaces and skills, human production approval, and audited write blocks.
  </p>
  <nav class="kb-exp-nav" aria-label="Experience sections">
    <a href="#film-section"><span>01</span>Walkthrough Video · 0:41</a>
    <a href="#walkthrough"><span>02</span>Multi-Role Delivery Walkthrough</a>
    <a href="#console-tour"><span>03</span>Archived screens</a>
  </nav>
</header>

<div id="film-section">
  <DemoFilm locale="en" />
</div>

<div id="walkthrough">
  <ExperienceSandbox locale="en" mode="teamflow" />
</div>

<section id="console-tour" class="kb-exp-console-wrap">
  <div class="kb-exp-section-head">
    <span class="kb-exp-eyebrow">Archived screenshots · Early beta</span>
    <h2>Archived screens</h2>
    <p>Historical screenshots from an earlier beta with sample data, kept for reference only. See the v0.1.0 demo video above for the current console UI.</p>
  </div>
  <ConsoleShowcase locale="en" />
</section>

<section class="kb-exp-cta" aria-label="Next steps">
  <div>
    <h3>Ready to run the full loop on your own cluster?</h3>
    <p>Start with a single binary against any existing Kubernetes cluster, or bootstrap a fresh Linux host with k3s and Envoy Gateway in one command.</p>
  </div>
  <div class="kb-exp-cta-actions">
    <a class="kb-exp-btn-primary" href="/en/guide/first-deployment">First Deployment Guide →</a>
    <a class="kb-exp-btn-ghost" href="/en/guide/ai-kit">Team Skill &amp; MCP Access Pack</a>
  </div>
</section>

</main>
