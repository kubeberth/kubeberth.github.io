---
layout: page
sidebar: false
aside: false
footer: false
title: KubeBerth Live Demo & Walkthrough
description: Watch real Codex command output and console recordings covering development access, a 20Gi storage review, test sign-off and production approval.
head:
  - - meta
    - property: og:image
      content: https://kubeberth.github.io/media/kubeberth-order-flow.en.webp
---

<main id="demo-film" class="kb-experience-page">

# AI deploys to dev. Who approves production?

<p class="kb-experience-intro">Real Codex command output and console recordings show a denied request, a 20Gi storage request and production approval. Then try the <a href="#walkthrough">team delivery flow</a> or enlarge the <a href="#console-tour">console views</a>.</p>

<DemoFilm locale="en" />

<div id="walkthrough">

<ExperienceSandbox locale="en" mode="teamflow" />

</div>

<section id="console-tour">
  <div class="kb-exp-section-head">
    <h2>Explore the real console</h2>
    <p>Switch between 5 live screenshots captured from a real k3s cluster without installing anything first.</p>
  </div>
  <ConsoleShowcase locale="en" />
</section>

</main>
