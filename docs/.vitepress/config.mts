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
      description: '面向 AI 时代的 Kubernetes 轻量化部署与管控平台',
      themeConfig: {
        nav: [
          { text: '快速开始', link: '/guide/quickstart' },
          { text: '管理员指南', link: '/guide/admin-handbook' },
          { text: 'AI 接入与部署', link: '/guide/ai-workflow' },
          { text: '发布晋级', link: '/guide/releases' },
          { text: '插件生态', link: '/guide/plugins' },
          { text: 'OpenAPI / MCP', link: '/reference/openapi-mcp' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '入门指南',
              items: [
                { text: '产品简介', link: '/guide/what-is-kubeberth' },
                { text: '快速开始', link: '/guide/quickstart' },
                { text: '架构与安全护栏', link: '/guide/architecture' },
              ],
            },
            {
              text: '使用文档',
              items: [
                { text: '集群管理员指南', link: '/guide/admin-handbook' },
                { text: 'AI 助手接入与部署', link: '/guide/ai-workflow' },
                { text: '多环境发布晋级', link: '/guide/releases' },
                { text: '插件中心与离线安装', link: '/guide/plugins' },
              ],
            },
            {
              text: '协议与参考',
              items: [
                { text: 'OpenAPI 与 MCP 参考', link: '/reference/openapi-mcp' },
              ],
            },
          ],
          '/reference/': [
            {
              text: '协议与参考',
              items: [
                { text: 'OpenAPI 与 MCP 参考', link: '/reference/openapi-mcp' },
                { text: '返回快速开始', link: '/guide/quickstart' },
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
          { text: 'Admin Guide', link: '/en/guide/admin-handbook' },
          { text: 'AI Workflow', link: '/en/guide/ai-workflow' },
          { text: 'Releases', link: '/en/guide/releases' },
          { text: 'Plugins', link: '/en/guide/plugins' },
          { text: 'OpenAPI / MCP', link: '/en/reference/openapi-mcp' },
        ],
        sidebar: {
          '/en/guide/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Overview', link: '/en/guide/what-is-kubeberth' },
                { text: 'Quickstart', link: '/en/guide/quickstart' },
                { text: 'Architecture & Guardrails', link: '/en/guide/architecture' },
              ],
            },
            {
              text: 'User Guides',
              items: [
                { text: 'Administrator Guide', link: '/en/guide/admin-handbook' },
                { text: 'AI Agent Integration', link: '/en/guide/ai-workflow' },
                { text: 'Release Promotions', link: '/en/guide/releases' },
                { text: 'Official Plugin Catalog', link: '/en/guide/plugins' },
              ],
            },
            {
              text: 'Reference',
              items: [
                { text: 'OpenAPI & MCP Spec', link: '/en/reference/openapi-mcp' },
              ],
            },
          ],
          '/en/reference/': [
            {
              text: 'Reference',
              items: [
                { text: 'OpenAPI & MCP Spec', link: '/en/reference/openapi-mcp' },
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
