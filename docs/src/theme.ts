import SpaciousLayout from 'vuesho/layouts/spacious'
import { baseTheme, defineTheme } from 'vuesho/theme'

export default defineTheme({
  extends: baseTheme,
  layouts: { default: SpaciousLayout },
  bodies: { 'og-image': () => import('./OGImage.vue') },
})
