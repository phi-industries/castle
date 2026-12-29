import vitesseDark from '@pierre/highlights/themes/vitesse-dark'
import vitesseLight from '@pierre/highlights/themes/vitesse-light'
import { createSite, recommendedPreset } from 'vuesho/config'
import { defineDocs } from 'vuesho/content'
import { ogImagePlugin } from 'vuesho/og'

const docs = defineDocs()

export default createSite(docs.toSource())
  .plugins(recommendedPreset(), ogImagePlugin())
  .config({
    head: [
      { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: 'any' } },
      {
        tag: 'link',
        attrs: { rel: 'icon', href: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      },
      { tag: 'link', attrs: { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' } },
      {
        tag: 'link',
        attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
      },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'Castle' } },
      { tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' } },
    ],
    markdown: { highlight: { themes: { light: vitesseLight, dark: vitesseDark } } },
    site: {
      name: 'Castle',
      logo: '/favicon.svg',
      description: 'A type-safe BullMQ library for defining queues and validating job inputs.',
      lang: 'en',
      baseUrl: 'https://castle.byphi.work',
      git: { user: 'phi-industries', repo: 'castle', branch: 'main', dir: 'docs' },
    },
  })
