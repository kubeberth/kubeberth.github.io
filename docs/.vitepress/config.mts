import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'KubeBerth',
  description: 'AI 管控的 Kubernetes 轻量化部署平台 — 单二进制、原生 Gateway API、三色分级审批与多环境发布晋级',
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
      description: 'AI 管控的 Kubernetes 轻量化部署平台',
      themeConfig: {
        nav: [
          { text: '快速上手', link: '/guide/quickstart' },
          { text: '管理员手册', link: '/guide/admin-handbook' },
          { text: 'AI 实战教程', link: '/guide/ai-workflow' },
          { text: '发布晋级', link: '/guide/releases' },
          { text: '插件生态', link: '/guide/plugins' },
          { text: 'OpenAPI / MCP', link: '/reference/openapi-mcp' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '认识与安装',
              items: [
                { text: '什么是 KubeBerth？', link: '/guide/what-is-kubeberth' },
                { text: '3 分钟快速安装', link: '/guide/quickstart' },
              ],
            },
            {
              text: '核心实操手册',
              items: [
                { text: '集群管理员保姆级手册', link: '/guide/admin-handbook' },
                { text: '产品经理 & AI 助手实战指南', link: '/guide/ai-workflow' },
                { text: '多环境发布晋级 (Dev → Prod)', link: '/guide/releases' },
                { text: '官方插件中心与离线安装', link: '/guide/plugins' },
              ],
            },
            {
              text: '协议与参考',
              items: [
                { text: 'AI OpenAPI & MCP 参考', link: '/reference/openapi-mcp' },
              ],
            },
          ],
          '/reference/': [
            {
              text: '协议与接口',
              items: [
                { text: 'AI OpenAPI & MCP 参考', link: '/reference/openapi-mcp' },
                { text: '返回快速上手', link: '/guide/quickstart' },
              ],
            },
          ],
        },
        outline: { label: '本页目录', level: [2, 3] },
        docFooter: { prev: '上一篇', next: '下一篇' },
        lastUpdated: { text: '最后更新于' },
        search: { provider: 'local' },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      title: 'KubeBerth',
      description: 'AI-Governed Kubernetes Deployment Platform',
      themeConfig: {
        nav: [
          { text: 'Quickstart', link: '/en/guide/quickstart' },
          { text: 'Architecture', link: '/en/guide/architecture' },
          { text: 'Plugins', link: '/en/guide/plugins' },
          { text: 'OpenAPI / MCP', link: '/en/reference/openapi-mcp' },
        ],
        sidebar: {
          '/en/guide/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Quickstart (3 Minutes)', link: '/en/guide/quickstart' },
                { text: 'Architecture & Guardrails', link: '/en/guide/architecture' },
                { text: 'Official Plugin Catalog', link: '/en/guide/plugins' },
              ],
            },
            {
              text: 'Reference',
              items: [
                { text: 'AI OpenAPI & MCP Spec', link: '/en/reference/openapi-mcp' },
              ],
            },
          ],
          '/en/reference/': [
            {
              text: 'Reference',
              items: [
                { text: 'AI OpenAPI & MCP Spec', link: '/en/reference/openapi-mcp' },
                { text: 'Back to Quickstart', link: '/en/guide/quickstart' },
              ],
            },
          ],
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
    footer: {
      message: '基于 Apache 2.0 协议开源 · 公众号：启泊科技',
      copyright: 'Copyright © 2026 KubeBerth Contributors',
    },
  },
})
