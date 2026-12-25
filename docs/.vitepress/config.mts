import { defineConfig } from 'vitepress'

function navigation(en: boolean) {
  const t = (zh: string, english: string) => en ? english : zh
  const page = (zh: string, english: string, path: string) => ({
    text: t(zh, english),
    link: (en ? '/en/' : '/') + path,
  })
  const guide = page('文档', 'Docs', 'guide/what-is-kubeberth')
  const first = page('首次部署指南', 'First deployment', 'guide/first-deployment')
  const quickstart = page('快速开始', 'Quickstart', 'guide/quickstart')
  const plugins = page('插件', 'Plugins', 'guide/plugins')
  const reference = page('API 与 CLI', 'API & CLI', 'reference/openapi-mcp')
  return {
    nav: [page('在线体验', 'Try it', 'experience'), first, guide, plugins, reference],
    sidebar: [
      {
        text: t('开始使用', 'Get started'),
        items: [
          { ...guide, text: t('认识 KubeBerth', 'About KubeBerth') },
          first,
          quickstart,
          page('国内网络安装', 'Installation in China', 'guide/china-install'),
          page('演示与互动体验', 'Video and walkthrough', 'experience'),
          page('团队试点手册', 'Team pilot guide', 'guide/pilot'),
          page('产品路线图', 'Roadmap', 'guide/roadmap'),
          page('实机验证记录', 'Field test', 'guide/field-test'),
          page('管理员配置', 'Administrator setup', 'guide/admin-handbook'),
          page('接入 AI Agent', 'Connect an AI agent', 'guide/ai-workflow'),
          page('团队 Skill 与 MCP 接入包', 'Team AI Kit (Skills & MCP)', 'guide/ai-kit'),
        ],
      },
      {
        text: t('治理与交付', 'Governance and delivery'),
        items: [
          page('管控范围与验证', 'Control scope and checks', 'guide/control-scope'),
          page('架构概览', 'Architecture', 'guide/architecture'),
          page('护栏与 403 处理', 'Guardrails and 403s', 'guide/guardrail-proxy'),
          page('密钥与日志脱敏', 'Secrets and log masking', 'guide/secret-vault'),
          page('审批与路由', 'Approvals and routing', 'guide/tri-color-approvals'),
          page('发布与 Helm 交付', 'Releases and Helm', 'guide/releases'),
          page('管理生产应用', 'Production operations', 'guide/production'),
          plugins,
        ],
      },
      {
        text: t('接口参考', 'Reference'),
        items: [
          { ...reference, text: 'OpenAPI & MCP' },
          page('命令行 CLI', 'CLI commands', 'reference/cli'),
          page('版本说明', 'Release notes', 'guide/changelog'),
          page('兼容性与部署检查', 'Compatibility and deployment', 'guide/compatibility'),
        ],
      },
    ],
    outline: { label: t('本页目录', 'On this page'), level: 2 as const },
    docFooter: { prev: t('上一篇', 'Previous'), next: t('下一篇', 'Next') },
    lastUpdated: { text: t('最后更新于', 'Last updated') },
    footer: {
      message: t('基于 Apache 2.0 协议开源 · 公众号：启泊科技', 'Released under the Apache 2.0 License.'),
      copyright: 'Copyright © 2026 KubeBerth Contributors',
    },
  }
}

export default defineConfig({
  title: 'KubeBerth',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    ['meta', { name: 'theme-color', content: '#5046df' }],
  ],
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      description: 'AI 写代码，KubeBerth 管交付。面向 AI 时代的云原生开发、运行与交付平台——把团队 Skill、MCP、受控 K8s 沙箱与生产发布收进同一条闭环。',
      themeConfig: {
        ...navigation(false),
        sidebarMenuLabel: '菜单',
        returnToTopLabel: '返回顶部',
        langMenuLabel: '切换语言',
        skipToContentLabel: '跳到正文',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      description: 'AI Writes Code. KubeBerth Ships It. The AI-native development, runtime, and delivery platform for Kubernetes — uniting team Skills, MCP toolchains, governed sandboxes, and production releases.',
      themeConfig: navigation(true),
    },
  },
  themeConfig: {
    logo: '/favicon.png',
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                displayDetails: '显示详情',
                resetButtonTitle: '清空搜索',
                backButtonTitle: '返回',
                noResultsText: '没有找到相关结果',
                footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
              },
            },
          },
        },
      },
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/kubeberth/kubeberth' }],
  },
})
