<script setup lang="ts">
defineProps<{ english: boolean }>()
</script>

<template>
  <svg class="kb-diagram" viewBox="0 0 640 446" role="img" :aria-label="english
      ? 'A coding assistant on the developer’s computer sends deployment requests to KubeBerth. KubeBerth checks permissions and records operations. In this example, the orders service runs in the target Kubernetes cluster.'
      : '开发者电脑上的编程助手向 KubeBerth 发起部署请求；KubeBerth 检查权限并记录操作；本示例中，订单服务运行在目标 Kubernetes 集群中。'">
    <defs>
      <linearGradient id="kb-face" x2="1" y2=".7">
        <stop stop-color="#9f99ff"/><stop offset=".32" stop-color="#6f70fa"/>
        <stop offset=".7" stop-color="#4144d8"/><stop offset="1" stop-color="#182794"/>
      </linearGradient>
      <linearGradient id="kb-edge">
        <stop stop-color="#5952d8"/><stop offset=".45" stop-color="#7567f7"/>
        <stop offset=".54" stop-color="#373fc7"/><stop offset=".95" stop-color="#4d8aec"/>
        <stop offset="1" stop-color="#82dcff"/>
      </linearGradient>
      <linearGradient id="kb-glass" x2=".8" y2=".8">
        <stop stop-color="#eceaff"/><stop offset=".52" stop-color="#ffffff"/><stop offset="1" stop-color="#cddfff"/>
      </linearGradient>
      <linearGradient id="kb-steel">
        <stop stop-color="#b0b6f2"/><stop offset=".47" stop-color="#d8d9ff"/>
        <stop offset=".53" stop-color="#949beb"/><stop offset="1" stop-color="#addeff"/>
      </linearGradient>
      <linearGradient id="kb-ice" x2=".9" y2=".35">
        <stop stop-color="#8172ff"/><stop offset=".5" stop-color="#626ffa"/><stop offset="1" stop-color="#40d4f6"/>
      </linearGradient>
      <radialGradient id="kb-fade">
        <stop offset=".28" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <pattern id="kb-grid" width="84" height="44" patternUnits="userSpaceOnUse">
        <path d="M0 22 42 0 84 22 42 44Z" fill="none" stroke="#8494d8" stroke-width=".8"/>
        <circle cx="42" r="2" fill="#939ee9"/>
      </pattern>
      <mask id="kb-falloff"><ellipse cx="320" cy="215" rx="350" ry="220" fill="url(#kb-fade)"/></mask>
      <filter id="kb-glow" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="13"/></filter>
      <path id="kb-tile" d="M-127-8 -16-66 Q0-74 16-66L127-8Q143 0 127 8L16 66Q0 74-16 66L-127 8Q-143 0-127-8Z"/>
      <path id="kb-depth" d="M-135 0H135V14Q135 18 127 22L16 80Q0 88-16 80L-127 22Q-135 18-135 14Z"/>
      <g id="kb-pad">
        <use href="#kb-depth" fill="url(#kb-steel)"/>
        <use href="#kb-tile" fill="url(#kb-glass)" stroke="#fff" stroke-width="2"/>
      </g>
      <g id="kb-server" stroke="#e0f4ff" stroke-width="1.4" stroke-linejoin="round">
        <path d="m0-26 25 13L0 0l-25-13Z" fill="#a1e6ff"/>
        <path d="M0 0v29l-25-13v-29Z" fill="#6397f5"/>
        <path d="M0 0v29l25-13v-29Z" fill="#3656cd"/>
        <path d="m-19-3 12 6" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path id="kb-shield" d="M320 65C340 82 368 91 393 96V150C393 195 370 227 320 251C270 227 247 195 247 150V96C272 91 300 82 320 65Z"/>
    </defs>

    <rect width="640" height="412" mask="url(#kb-falloff)" opacity=".44" fill="url(#kb-grid)"/>
    <g fill="none" stroke-linejoin="round">
      <path d="M25 213 260 336Q320 367 380 336L615 213M136 92 303 5Q320-3 337 5L504 92" stroke="#969bec" opacity=".34" stroke-dasharray="5 6"/>
      <path d="M92 145 320 265 548 145" stroke="#99a2eb" stroke-width="9" opacity=".25"/>
      <path d="M92 145 320 265 548 145" stroke="url(#kb-ice)" stroke-width="3.5"/>
      <path class="kb-signal" d="M92 145 320 265 548 145" stroke="white" stroke-width="2.5" stroke-dasharray="8 36"/>
      <path d="m183 186 5 10-13 1M452 186l13 1-5 10" stroke="var(--vp-c-brand-1)" stroke-width="3"/>
    </g>
    <g fill="#444ad7" opacity=".28" filter="url(#kb-glow)">
      <ellipse cx="320" cy="302" rx="118" ry="43"/>
      <ellipse v-for="x in [92,548]" :key="x" :cx="x" cy="170" rx="65" ry="20"/>
    </g>
    <g v-for="x in [92,548]" :key="x" :transform="'translate(' + x + ',148) scale(.59)'">
      <use href="#kb-depth" fill="url(#kb-edge)" y="10"/>
      <use href="#kb-pad"/>
    </g>
    <!-- Agent terminal and cluster -->
    <g transform="translate(47 65) skewY(13)">
      <rect x="6" y="-5" width="86" height="67" rx="11" fill="url(#kb-steel)" stroke="#fff"/>
      <rect width="86" height="67" rx="10" fill="#212863" stroke="#e4e7ff" stroke-width="3"/>
      <path d="m16 23 13 10-13 10m22 0h19" fill="none" stroke="#87efff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m69 8 2 8 8 3-8 2-2 8-3-8-8-2 8-3Z" fill="white"/>
    </g>
    <use href="#kb-server" x="521" y="124"/>
    <use href="#kb-server" x="575" y="124"/>
    <use href="#kb-server" x="548" y="82"/>
    <!-- Layered policy platform -->
    <g transform="translate(320 230)">
      <use href="#kb-pad" y="46"/>
      <use href="#kb-depth" y="21" fill="url(#kb-edge)"/>
      <use href="#kb-tile" y="21" fill="url(#kb-ice)" stroke="#b0deff" stroke-width="2"/>
      <use href="#kb-pad"/>
      <use href="#kb-tile" transform="scale(.86)" fill="none" stroke="#bdc1ff"/>
      <ellipse cy="7" rx="75" ry="15" filter="url(#kb-glow)" fill="#5452c7" opacity=".55"/>
      <path d="m55 49 24-13m7-4 7-4" stroke="white" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <use href="#kb-shield" x="8" y="-4" fill="url(#kb-ice)" stroke="#adcdff" stroke-width="5" stroke-linejoin="round"/>
    <use href="#kb-shield" fill="url(#kb-face)" stroke="url(#kb-glass)" stroke-width="6" stroke-linejoin="round"/>
    <path d="M320 80q29 21 60 26v44q0 54-60 86-60-32-60-86v-44q31-5 60-26Z" fill="none" stroke="#d0eaff" stroke-opacity=".55" stroke-width="1.5"/>
    <path d="M320 80q29 21 60 26v14l-113 65q-7-14-7-35v-44q31-5 60-26Z" fill="white" opacity=".09"/>
    <path d="m286 157 24 24 46-51" fill="none" stroke="#2929ac" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/>
    <path d="m286 153 24 24 46-51" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <g text-anchor="middle" class="kb-diagram-captions">
      <text x="108" y="226" :font-size="english ? 22 : 24" class="kb-caption-title">{{ english ? 'Coding agent' : '本地编程助手' }}</text>
      <text x="108" y="257" :font-size="english ? 21 : 22" class="kb-caption-detail">{{ english ? 'From your computer' : '发起部署请求' }}</text>
      <text x="532" y="226" font-size="24" class="kb-caption-title">Kubernetes</text>
      <text x="532" y="257" :font-size="english ? 20 : 22" class="kb-caption-detail">{{ english ? 'Runs orders-api' : '运行订单服务' }}</text>
      <text x="320" y="390" font-size="26" class="kb-caption-title">KubeBerth</text>
      <text x="320" y="424" :font-size="english ? 21 : 23" class="kb-caption-detail">{{ english ? 'Checks permissions · Records operations' : '检查权限，记录操作' }}</text>
    </g>
  </svg>
</template>

<style scoped>
.kb-diagram-captions text {
  /* A background halo keeps labels readable over the decorative grid. */
  paint-order: stroke fill;
  stroke: var(--vp-c-bg, #fff);
  stroke-width: 3px;
  stroke-linejoin: round;
}
.kb-caption-title { fill: var(--kb-ink, #111934); font-weight: 700; }
.kb-caption-detail { fill: var(--kb-body, #475574); font-weight: 500; }
</style>
