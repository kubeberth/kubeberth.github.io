import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'KubeBerth',
  description: '面向 AI 时代的 Kubernetes 轻量化部署与管控平台',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    ['meta', { name: 'theme-color', content: '#4f46e5' }],
  ],
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'KubeBerth',
      description: '把 Kubernetes 交给 AI 部署，把安全边界牢牢握在手里',
      themeConfig: {
        nav: [
          { text: '快速开始', link: '/guide/quickstart' },
          { text: '核心机制', link: '/guide/guardrail-proxy' },
          { text: '场景指南', link: '/guide/ai-workflow' },
          { text: '插件生态', link: '/guide/plugins' },
          { text: '协议与 CLI', link: '/reference/openapi-mcp' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '开始使用',
              items: [
                { text: '为什么选择 KubeBerth', link: '/guide/what-is-kubeberth' },
                { text: '快速开始与安装', link: '/guide/quickstart' },
              ],
            },
            {
              text: '核心机制（产品特色）',
              items: [
                { text: '透明护栏代理与自纠错', link: '/guide/guardrail-proxy' },
                { text: '密钥盲引用与日志脱敏', link: '/guide/secret-vault' },
                { text: '三色审批与原生 Gateway API', link: '/guide/tri-color-approvals' },
                { text: '总体架构概览', link: '/guide/architecture' },
              ],
            },
            {
              text: '场景实操指南',
              items: [
                { text: '接入 Cursor / Claude Code / MCP', link: '/guide/ai-workflow' },
                { text: '集群治理与百人团队接入', link: '/guide/admin-handbook' },
                { text: 'Dev → Prod 发布晋级与 Helm 交付', link: '/guide/releases' },
                { text: '插件生态与离线交付', link: '/guide/plugins' },
              ],
            },
            {
              text: '协议与参考',
              items: [
                { text: 'OpenAPI v1 & MCP 规范', link: '/reference/openapi-mcp' },
                { text: 'CLI 命令行参考', link: '/reference/cli' },
              ],
            },
          ],
          '/reference/': [
            {
              text: '协议与参考',
              items: [
                { text: 'OpenAPI v1 & MCP 规范', link: '/reference/openapi-mcp' },
                { text: 'CLI 命令行参考', link: '/reference/cli' },
              ],
            },
            {
              text: '返回文档',
              items: [
                { text: '为什么选择 KubeBerth', link: '/guide/what-is-kubeberth' },
                { text: '快速开始与安装', link: '/guide/quickstart' },
              ],
            },
          ],
        },
        outline: { label: '本页目录', level: [2, 3] },
        docFooter: { prev: '上一篇', next: '下一篇' },
        lastUpdated: { text: '最后更新于' },
        footer: {
          message: '基于 Apache 2.0 协议开源 · 公众号：启泊科技',
          copyright: 'Copyright © 2026 KubeBerth Contributors',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'KubeBerth',
      description: 'Give AI Agents Kubernetes Access — Without Giving Up Control',
      themeConfig: {
        nav: [
          { text: 'Quickstart', link: '/en/guide/quickstart' },
          { text: 'Core Concepts', link: '/en/guide/guardrail-proxy' },
          { text: 'Guides', link: '/en/guide/ai-workflow' },
          { text: 'Plugins', link: '/en/guide/plugins' },
          { text: 'API & CLI', link: '/en/reference/openapi-mcp' },
        ],
        sidebar: {
          '/en/guide/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Why KubeBerth', link: '/en/guide/what-is-kubeberth' },
                { text: 'Quickstart & Installation', link: '/en/guide/quickstart' },
              ],
            },
            {
              text: 'Core Concepts',
              items: [
                { text: 'Guardrail Proxy & Self-Correction', link: '/en/guide/guardrail-proxy' },
                { text: 'Blind Secret Vault & Redaction', link: '/en/guide/secret-vault' },
                { text: 'Tri-Color Approvals & Gateway API', link: '/en/guide/tri-color-approvals' },
                { text: 'Architecture Overview', link: '/en/guide/architecture' },
              ],
            },
            {
              text: 'How-To Guides',
              items: [
                { text: 'Cursor, Claude Code & MCP', link: '/en/guide/ai-workflow' },
                { text: 'Admin & Team-Scale Onboarding', link: '/en/guide/admin-handbook' },
                { text: 'Release Promotions & Helm Delivery', link: '/en/guide/releases' },
                { text: 'Plugin Catalog & Air-Gapped Install', link: '/en/guide/plugins' },
              ],
            },
            {
              text: 'Reference',
              items: [
                { text: 'OpenAPI v1 & MCP Spec', link: '/en/reference/openapi-mcp' },
                { text: 'CLI Reference', link: '/en/reference/cli' },
              ],
            },
          ],
          '/en/reference/': [
            {
              text: 'Reference',
              items: [
                { text: 'OpenAPI v1 & MCP Spec', link: '/en/reference/openapi-mcp' },
                { text: 'CLI Reference', link: '/en/reference/cli' },
              ],
            },
            {
              text: 'Guides',
              items: [
                { text: 'Why KubeBerth', link: '/en/guide/what-is-kubeberth' },
                { text: 'Quickstart & Installation', link: '/en/guide/quickstart' },
              ],
            },
          ],
        },
        outline: { label: 'On this page', level: [2, 3] },
        docFooter: { prev: 'Previous', next: 'Next' },
        lastUpdated: { text: 'Last updated' },
        footer: {
          message: 'Released under the Apache 2.0 License.',
          copyright: 'Copyright © 2026 KubeBerth Contributors',
        },
      },
    },
  },
  themeConfig: {
    logo: '/logo.jpg',
    siteTitle: 'KubeBerth',
    search: { provider: 'local' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/kubeberth/kubeberth' },
    ],
  },
})
