---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth Live Demo & Walkthrough
description: Follow a full delivery loop through scoped AI access, storage governance, QA verification, and production release approval.
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-order-flow.en.webp?v=2
---

<main id="demo-film" class="kb-experience-page">

<header class="kb-exp-hero">
  <span class="kb-exp-pill"><i></i>Recorded cluster film + interactive walkthrough · No install required</span>
  <h1>
    <span>AI deploys to dev.</span>
    <span class="kb-exp-focus">Who governs production?</span>
  </h1>
  <p class="kb-experience-intro">
    Follow an order service from development to production and see how KubeBerth unites team Skills &amp; MCPs, governed Kubernetes sandboxes, real-time 403 guardrails, and human release approvals in one loop.
  </p>
  <nav class="kb-exp-nav" aria-label="Experience sections">
    <a href="#film-section"><span>01</span>Recorded Film · 1:10</a>
    <a href="#walkthrough"><span>02</span>Multi-Role Delivery Walkthrough</a>
    <a href="#console-tour"><span>03</span>Real Console UI Tour</a>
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
    <span class="kb-exp-eyebrow">REAL CONSOLE UI</span>
    <h2>Explore the real console</h2>
    <p>Switch across 5 live screenshots of the redesigned console (Workbench, Skills &amp; MCP, Spaces &amp; Topology, Releases, and Audit Log) and click any frame to inspect full-resolution details.</p>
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
