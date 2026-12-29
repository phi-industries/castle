import { defineConfig } from 'vite'
import vuesho from 'vuesho/vite'

export default defineConfig({
  plugins: [vuesho()],
  nitro: {
    vercel: { functions: { runtime: 'bun1.4.x' } },
  },
})
