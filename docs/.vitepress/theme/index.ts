import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import HomeLanding from './HomeLanding.vue'
import ExperienceSandbox from './ExperienceSandbox.vue'
import DemoFilm from './DemoFilm.vue'
import ConsoleShowcase from './ConsoleShowcase.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('HomeLanding', HomeLanding)
    app.component('ExperienceSandbox', ExperienceSandbox)
    app.component('DemoFilm', DemoFilm)
    app.component('ConsoleShowcase', ConsoleShowcase)
  },
} satisfies Theme
