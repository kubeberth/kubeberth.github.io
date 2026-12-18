import { defineConfig } from 'vitepress'

function navigation(en: boolean) {
  const t = (zh: string, english: string) => en ? english : zh
  const page = (zh: string, english: string, path: string) => ({
    text: t(zh, english),
    link: (en ? '/en/' : '/') + path,
  })
  const guide = page('文档', 'Docs', 'guide/what-is-kubeberth')
  const quickstart = page('快速开始', 'Quickstart', 'guide/quickstart')
  const plugins = page('插件', 'Plugins', 'guide/plugins')
  const reference = page('API 与 CLI', 'API & CLI', 'reference/openapi-mcp')
  return {
    nav: [page('在线体验', 'Try it', 'experience#walkthrough'), quickstart, guide, plugins, reference],
    sidebar: [
      {
        text: t('开始使用', 'Get started'),
        items: [
          { ...guide, text: t('认识 KubeBerth', 'About KubeBerth') },
          quickstart,
          page('国内网络安装', 'Installation in China', 'guide/china-install'),
          page('浏览器体验', 'Browser walkthrough', 'experience#walkthrough'),
          page('实测交付教程', 'Field tutorial', 'guide/field-test'),
          page('管理员配置', 'Administrator setup', 'guide/admin-handbook'),
          page('接入 AI 助手', 'Connect an AI agent', 'guide/ai-workflow'),
        ],
      },
      {
        text: t('治理与交付', 'Governance and delivery'),
        items: [
          page('管控范围与验证（正式版）', 'Control scope (stable release)', 'guide/control-scope'),
          page('架构概览', 'Architecture', 'guide/architecture'),
          page('护栏与 403 处理', 'Guardrails and 403s', 'guide/guardrail-proxy'),
          page('密钥与日志脱敏', 'Secrets and log masking', 'guide/secret-vault'),
          page('审批与路由', 'Approvals and routing', 'guide/tri-color-approvals'),
          page('发布与 Helm 交付', 'Releases and Helm', 'guide/releases'),
          plugins,
        ],
      },
      {
        text: t('接口参考', 'Reference'),
        items: [
          { ...reference, text: 'OpenAPI & MCP' },
          page('命令行 CLI', 'CLI commands', 'reference/cli'),
          page('版本更新日志', 'Platform changelog', 'guide/changelog'),
          page('兼容性与升级', 'Compatibility and upgrades', 'guide/compatibility'),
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
      description: '统一管理编程智能体在 Kubernetes 中的操作权限、资源申请与应用部署。通过安全护栏、审批机制和操作审计，帮助团队掌握智能体的部署行为与资源使用情况。',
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
      description: 'Manage coding agents’ permissions, resource requests and application deployments in Kubernetes from one place. Guardrails, approvals and operation audits help teams understand how agents deploy applications and use resources.',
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
