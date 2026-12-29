import { createOxfmtConfig } from '@tobyngn/oxconfig'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  pack: {
    deps: {
      resolveDepSubpath: true,
    },
    dts: {
      generator: 'tsrs',
    },
    exports: true,
  },
  lint: {
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: createOxfmtConfig({ type: 'library' }),
})
